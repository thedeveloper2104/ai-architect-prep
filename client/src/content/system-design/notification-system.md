---
title: "Design a Notification System"
area: "Distributed patterns"
level: "Intermediate"
minutes: 12
slug: "notification-system"
status: "published"
---

# Design a Notification System

## Overview

A notification system is a shared, multi-channel delivery platform that lets any internal service reach users without each team re-implementing delivery, retries, rate limiting, or preference handling. Producers describe what happened (an event like order shipped or login from new device); the system decides which channels (push, email, SMS, in-app), renders the content, talks to external providers, retries on failure, and tracks end-to-end delivery status.

## Detailed Description

### Core problem statement

The easy part is sending one push notification. The hard parts are:

- Fan-out scale: one event can target millions of users across multiple channels
- Reliability: external providers (FCM, APNs, Twilio, SES) are slow and fail; messages must not be lost
- Exactly-once feel: queues redeliver, producers retry, and external calls are side effects duplicates must be suppressed
- User respect: per-channel opt-outs, category opt-outs, quiet hours, frequency caps, and unsubscribe must be honored before every send
- Isolation: a slow SMS provider or a 10-million-message marketing blast must never delay a password reset or 2FA code

### High-level architecture

Internal Services Notification API Kafka (ingestion topic) Router Fan-out Push Queue Email Queue SMS Queue In-App Store Push Worker Email Worker SMS Worker APNs / FCM SES / SendGrid Twilio / SNS

Stages:

1. Notification API (ingestion) Single entry point. Authenticates the producer, validates the payload against a template schema, checks an idempotency key, persists the request durably, enqueues it, and returns 202 Accepted in milliseconds. No provider call happens here, so producers are decoupled from provider latency.

2. Router / Fan-out Consumes ingestion events. For single-user events it resolves the user's devices and channel preferences; for broadcasts it expands an audience in batches. It applies user preferences, quiet hours, and rate limits, renders templates, and places one job per (user, channel) onto channel-specific, priority-specific queues.

3. Channel workers Stateless pools, one per channel (push, email, SMS). Each worker re-checks preferences, renders the template with the user's locale and variables, calls the matching provider adapter, records the delivery attempt, and retries transient failures. Failure in one channel (e.g., SMS provider down) is isolated push and email keep flowing.

4. External providers APNs (iOS) / FCM (Android, web) for push; SES / SendGrid / Mailgun for email; Twilio / AWS SNS for SMS. Push payloads should be small (you have a new message + deep-link ID) rather than full content, for privacy and size limits.

5. Delivery tracking & feedback Every attempt is recorded (queued, sent, delivered, failed, opened). Provider callbacks (delivery receipts, bounces, complaints, unsubscribe, invalid-token feedback) update status asynchronously and feed back into preferences (suppress hard bounces, retire dead push tokens).

### Key design decisions

| Decision | Rationale |
|----------|-----------|
| Async, queue-based acceptance (202 Accepted) | Producers never block on slow providers; queues absorb bursts and backpressure |
| Per-channel + per-priority queues | Isolation: transactional (OTP, password reset) never queues behind marketing; independent scaling and rate limits per provider |
| Idempotency keys | Producer supplies a deterministic key (e.g., order-8812-shipped); API does a conditional insert before enqueueing. A second check in the worker before the provider call guards against crashes between enqueue and send |
| At-least-once + dedup | Queues guarantee at-least-once; deterministic delivery IDs (hash(notification_id, channel)) and INSERT ON CONFLICT DO NOTHING make duplicates rare and harmless |
| Retries with exponential backoff + jitter | Transient failures (429, 5xx, timeouts) retry on a schedule (e.g., 2s, 4s, 8s, 16s, 30s, then DLQ). Jitter prevents thundering herds when a provider recovers |
| Dead-letter queue (DLQ) | Messages exhausting retries go to a DLQ for inspection; never silently dropped |
| Provider failover & circuit breakers | For SMS and email, a secondary provider exists; a circuit breaker trips after consecutive failures and routes to the secondary. Push has no alternative (only APNs/FCM), so push simply queues until they recover |
| Preferences & compliance | Per-user, per-category, per-channel opt-ins; quiet hours (non-urgent delayed, urgent bypass); frequency caps; unsubscribe links honored for email/SMS |
| Template registry | Notification types registered once with category, priority, default channels, and versioned, localized templates producers reference a name, not raw text |

### Data model

```
notifications
- notification_id (PK)
- idempotency_key (unique)
- user_id
- template_id
- category (security / transactional / social / marketing)
- priority (critical / high / low)
- data (template variables JSON)
- send_at (nullable, for scheduling)
- created_at

delivery_attempts
- attempt_id (PK)
- notification_id
- user_id
- channel (push / email / sms / in_app)
- provider
- provider_message_id
- status (queued / sent / delivered / failed / bounced / opened)
- attempt_count
- last_error
- created_at / updated_at

user_preferences
- user_id
- category
- channel
- enabled (boolean)
- quiet_start / quiet_end (user local time)

user_devices
- user_id
- device_id
- platform (ios / android / web)
- push_token
- is_valid

templates
- template_id (PK)
- channel
- locale
- subject
- body (with placeholders like {{user_name}})
- version

rate_limit_counters
- key (user_id:category:window) count + TTL
```

### Interview prep notes (Q&A)

Q: Why not send synchronously from the API?

A: Providers are external, slow, and failure-prone. Synchronous dispatch blocks the producer, ties up threads, and turns a provider outage into a product-service outage. Queues decouple intake from delivery and absorb bursts.

Q: How do you prevent duplicate notifications?

A: Three layers: (1) idempotency key at the API with conditional insert before enqueue; (2) deterministic delivery ID checked by the worker before calling the provider; (3) provider-side collapse/idempotency keys where supported (FCM message-id, APNs collapse-id). Accept the honest limit: a crash after provider acceptance but before recording success can still cause a rare duplicate tolerate it for marketing, avoid it for payments/security by using provider dedup.

Q: Transactional vs marketing how do you keep them isolated?

A: Separate Kafka topics and worker pools by priority. Transactional consumers drain quickly and are never starved by a marketing blast. Promotional traffic is shaped/throttled; transactional traffic may burst. Critical lanes (security, OTP) bypass quiet hours and frequency caps.

Q: What does at-least-once mean and why not exactly-once?

A: True exactly-once across an external provider is impossible the provider is outside your transaction boundary. At-least-once (queue redelivery + producer retry) combined with idempotency keys gives the illusion of exactly-once to the user. For critical messages prefer at-least-once; for marketing, at-most-once is acceptable.

Q: How do you handle quiet hours?

A: Per-user quiet-hours window in local time. Non-urgent sends inside the window are deferred (scheduled to the end of quiet hours), not dropped. Urgent categories (security, fraud, OTP) bypass quiet hours entirely.

Q: What about push tokens that go dead?

A: Provider feedback (APNs 410 Unregistered, FCM UNREGISTERED, email hard bounces) marks the token/address invalid so you stop sending. Repeated sends to dead addresses damage sender reputation and waste money.
