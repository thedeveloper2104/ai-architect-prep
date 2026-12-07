# Design: Real-Time Fraud Detection System

**Template used:** AI System Design Template — One Pager  
**Question:** Design a real-time fraud detection system  
**Context:** ML Engineer / Data Scientist → AI Architect  
**Time:** 45 min drill

---

## 1. Clarify — Questions I'd Ask (before designing)

| # | Question | Why it matters |
|---|---|---|
| 1 | What fraud type? (payment transaction, account takeover, promo abuse, merchant fraud) | Different signals, models, and SLAs |
| 2 | What is peak QPS and average transaction volume? | Sizing the serving infrastructure |
| 3 | What is the latency SLA? (p50 / p99) | Payment authorization can't wait; drives architecture |
| 4 | What data is available? (user, device, location, merchant, transaction history, past chargebacks) | Feature set and cold-start strategy |
| 5 | What is the cost of a false positive vs false negative? | Precision/recall tuning and business logic |
| 6 | Is this for fintech, e-commerce, or banking? | Regulatory context (PCI-DSS, explainability, residency) |
| 7 | What is the current fraud detection approach? (rules-only? nothing?) | Migration path and baseline for comparison |
| 8 | Team size and ML/DSE skills? | Build vs buy and model complexity ceiling |

---

## 2. NFRs — Quantified

| NFR | Target | Why |
|---|---|---|
| Latency | p99 < 200 ms end-to-end | Transaction authorization timeout |
| Availability | 99.99% | Payments cannot be down |
| Throughput | 5,000 QPS peak | Black Friday / sale traffic |
| Feature freshness | < 60 seconds for velocity features | Fraudsters move fast |
| Cost | < $5K / month at MVP scale | Startup budget |
| Detection recall | > 85% of fraud dollars caught | Business loss |
| Precision | > 60% of flags are true fraud | False positives annoy customers |
| Explainability | Reason codes for every declined txn | Customer support + compliance |

---

## 3. Choose Approach

| Decision | Option A | Option B | Chose | Because |
|---|---|---|---|---|
| Model type | Rules-only | Gradient Boosting (XGBoost/LightGBM) + rules | **Hybrid (Model + Rules)** | Rules catch known patterns instantly; model catches novel patterns. Pure model too slow to explain; pure rules miss new fraud types. |
| Serving | Batch scoring nightly | Real-time online inference | **Real-time** | Fraud happens at transaction time; batch is too late. |
| Build vs buy | Build custom scoring | Buy Stripe Radar / Sift / Forter | **Build model, buy managed feature store (optional)** | Fraud patterns are domain-specific; we have DS team. Managed feature store saves ops; model is our IP. |
| Data store | Postgres for features | Redis / DynamoDB / Feature Store | **Redis for hot features + Postgres for history** | Sub-millisecond feature lookup at inference time. |
| What we don't build in v1 | | | **LLM-based fraud narrative, real-time graph ML, dark web monitoring** | Over-engineered for v1; add later if recall needs improvement. |

---

## 4. Components & Data Flow

```
[ Client / POS / App ] → [ API Gateway / Auth ] → [ Ingestion (Kafka / Kinesis) ]
                                                          ↓
                                               [ Stream Processing (Flink / Spark Streaming) ]
                                                          ↓
                                               [ Feature Store (Redis hot store) ]
                                                          ↓
                                               [ Rules Engine (known fraud patterns) ]
                                                          ↓
                                               [ Model Server (XGBoost / Triton / FastAPI) ]
                                                          ↓
                                               [ Scoring Aggregator (Model + Rules) ]
                                                          ↓
                                               [ Decision: Approve / Review / Decline ] → [ User ]
                                                          ↓
                                               [ Feedback: Chargebacks, Manual Review Labels ] → [ Batch Retraining ]
                                                          ↓
                                               [ Monitoring: Drift, FP/FN, Latency ]
```

**Components:**
- **Ingestion:** Kafka topic for raw transaction events (auth requests)
- **Stream Processing:** Flink/Spark Streaming computes real-time features — velocity (txns in last 1h/24h by user/device/merchant), geo mismatch, new device flag
- **Feature Store:** Redis cluster for sub-ms lookup of hot features; Postgres for historical user/merchant profiles
- **Rules Engine:** Lightweight rule checks — velocity spikes, blocked countries, high-risk MCC codes, velocity on new card
- **Model Server:** XGBoost/LightGBM model loaded in memory; served via Triton Inference Server or custom FastAPI with GPU/CPU batching
- **Scoring Aggregator:** Weighted combination of rules score + model probability; outputs final risk score + reason codes
- **Decision Service:** Apply business thresholds — auto-approve, auto-decline, or send to manual review queue
- **Feedback Loop:** Chargeback webhooks + manual review outcomes stored in data warehouse; weekly batch retraining
- **Monitoring:** Drift detection on input features, false positive/negative rates, p99 latency dashboard

---

## 5. Trade-offs — Name at Least 3

| Decision | Chose | Rejected | Because (cost vs benefit) |
|---|---|---|---|
| Model type | XGBoost + rules | Deep Learning (DNN / Transformer) | XGBoost gives sub-10ms inference, feature importance (explainability), and works well on tabular transaction data. DL is slower, harder to explain, and overkill for structured tabular fraud data. |
| Features | Streaming (Flink) + batch profile | Pure batch precomputation | Streaming catches fraud within minutes; batch is cheaper but stale. Hybrid keeps cost low (batch for user profile) while keeping velocity fresh. |
| Build vs buy | Build scoring model | Buy Stripe Radar / Sift | Building gives us IP tailored to our merchant mix and data. Buying is faster but expensive per-transaction and black-box (hard to tune recall for our business). |
| Serving | Single model endpoint | Ensemble of multiple models | Single model keeps latency predictable and ops simple. Ensemble adds accuracy but complexity and latency risk at 5k QPS. |

**Golden rule check:** Every "chose" names what was given up (DL accuracy → explainability/latency; pure batch → freshness; buying → cost control/IP).

---

## 6. Risks & Failure Modes

- **At scale:** Redis feature store becomes hotspot at 5k QPS → shard by user_id, add read replicas, or move hot keys to local in-memory cache.
- **Cold start:** New users/merchants have no history → fall back to device-level rules, default risk score, and manual review queue for first N transactions.
- **Silent failure:** Concept drift — fraudsters change tactics, model recall drops silently → monitor chargeback rate and feature distribution drift; alert if recall < threshold for 3 days; trigger retraining.
- **False positives:** Legitimate transactions declined → customers churn, support tickets spike → tune threshold per merchant segment, provide appeal/manual review path.
- **Adversarial probing:** Fraudsters send small transactions to test boundaries → rate-limit per device/IP, monitor velocity anomalies.
- **Data quality:** Missing device_id or geo at inference → default to "unknown" feature bucket, downgrade confidence, route to manual review.
- **Compliance:** PCI-DSS scope, data residency (EU transactions stay in EU), right to explanation → tokenize PAN, regional deployment, store reason codes.

---

## 7. Decision — One Paragraph

**v1:** Build a hybrid real-time fraud detection system: transaction events ingested via Kafka, real-time velocity features computed with Flink into a Redis feature store, scored by an XGBoost model combined with a lightweight rules engine via a scoring aggregator, and routed to approve/review/decline decisions. Feedback from chargebacks and manual review labels feeds a weekly batch retraining pipeline. **Biggest accepted risk:** Cold-start for new users/merchants with no history — mitigated by default risk scoring and manual review. **First validation:** Run in shadow mode (score but don't block) for 2–4 weeks against current rules-only baseline; measure lift in fraud dollars caught and false positive rate before enabling auto-decline.

---

## Interview Cheat Phrases (for this design)

- "Given the team has data scientists but limited ML ops, I'd build the model in-house but use a managed feature store to reduce ops overhead."
- "The trade-off here is recall vs precision — I'd tune for higher recall because fraud dollars lost are more expensive than a few annoyed customers."
- "p99 latency < 200 ms is non-negotiable; that's why I chose XGBoost over a deep ensemble."
- "If we had more time, I'd add graph ML to detect fraud rings sharing devices or addresses."
- "The biggest risk is concept drift; I'd monitor chargeback rates and retrain weekly."

---

**Next:** Fill this same template for "Design a recommendation engine" or "Design enterprise RAG" in your Week 1–2 drills.
