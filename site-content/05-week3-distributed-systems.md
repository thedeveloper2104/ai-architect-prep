# Week 3 — Distributed System Foundations

**Source:** original interview-ready notes (no single book; draws on Kleppmann’s *Designing Data-Intensive Applications* concepts and the ML Design Interview case studies)  
**Goal:** Master the distributed patterns that every ML system case study builds on — CAP theorem, consistency models, load balancing, caching, async messaging, database patterns, and resilience.

---

## How to use

- Spend **15–20 min per pattern**. Draw the box-and-arrow diagram for each one before reading the trade-offs.
- Quantify every characteristic (p99 latency, availability %, throughput).
- Write **ADR-002** and **two STAR stories** by end of week.
- Run the **distributed drills** (global fraud scorer, real-time recommendation feed) using the one-page design template.

---

## Distributed system foundations

| Pattern | What it solves | Key idea | Trade-off |
|---------|---------------|----------|-----------|
| **CAP theorem** | You can’t have all three under a network partition | Consistency, Availability, Partition tolerance — pick two | Choose CP or AP based on the use case; there is no “avoid partitions” option |
| **Consistency models** | What clients see after a write | Strong (linearizable) vs eventual vs causal vs session | Strong = simpler to reason about, higher latency/lower availability |
| **Load balancing** | Spread traffic across instances | Round-robin, least-connections, consistent hashing | Consistent hashing reduces rebalancing on scale events |
| **Caching** | Reduce latency and backend load | Read-through, write-through, write-behind, cache-aside | Cache invalidation is one of the two hard problems in CS |
| **Async messaging** | Decouple producers and consumers | Message queues (Kafka, RabbitMQ, SQS), pub/sub | Added operational complexity, eventual consistency, ordering guarantees |
| **Database patterns** | Scale reads and writes | Read replicas, sharding, primary-secondary | Sharding complicates cross-shard queries; replication lag |
| **Resilience patterns** | Survive partial failures | Circuit breaker, retry with backoff, bulkhead, timeout | Aggressive retries can amplify load (retry storms) |

**Memory hook**  
> Under a partition, choose consistency or availability — never both. Cache to cut latency, queue to cut coupling, replicate to cut risk.

---

## Numbers I Know (distributed systems)

| Quantity | Estimate | Source / note |
|----------|----------|---------------|
| Local RAM access | ~100 ns | Single machine |
| Same-datacenter RPC | ~0.5–1 ms | LAN round trip |
| Cross-region RPC | ~20–100 ms | WAN, speed of light |
| Disk seek (SSD) | ~0.1 ms | Random read |
| Disk sequential read | ~500 MB/s | Throughput |
| Network (1 Gbps) | ~125 MB/s | Theoretical max |
| Kafka throughput | ~100K–1M msgs/sec | Depends on msg size |
| Cache hit ratio target | 80–95% | Hot data |
| Read:write ratio | 10:1 content; 1:1 logging | Use case dependent |

**Memory hook**  
> Latency numbers every architect should know: RAM ~100ns, DC ~1ms, region ~50ms. If you don’t know them, you can’t budget them.

---

## ADR-002: Strong vs eventual consistency for the fraud scorer

**Decision:** Use **eventual consistency** for the real-time fraud scorer’s feature store, with **strong consistency** only for the final decision record.

**Context**  
A global fraud scoring service must return a decision in <100ms. It reads user/merchant features from a distributed store and writes the scoring decision to an audit log.

**Options considered**

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| Strong consistency everywhere | Simple reasoning, no stale reads | High latency, lower availability under partition | ❌ Rejected |
| Eventual consistency everywhere | Low latency, high availability | Stale features → possible false accepts/rejects | ❌ Rejected |
| Hybrid (eventual features + strong decision) | Fast scoring, auditable decision trail | Two consistency models to operate | ✅ Chosen |

**Consequences**  
- Positive: Sub-100ms scoring SLA; system stays available during partitions; decision audit is trustworthy.
- Negative: Feature staleness window (seconds); need monitoring for replication lag; two consistency models to reason about.
- Risk: Stale feature → missed fraud pattern. Mitigation: short TTL on cached features, alert on replication lag > 5s.

**Say this in interview**  
*"I’d make the feature store eventually consistent for low latency, but write the final fraud decision with strong consistency so the audit trail is always correct."*

---

## STAR story prep (draft 3)

**Story 3 — A distributed system you debugged under pressure**  
- **S:** What production incident or outage?  
- **T:** What was the blast radius and SLO impact?  
- **A:** What did you investigate, what was the root cause, what did you change?  
- **R:** What was the MTTR and what prevented recurrence?  

**Story 4 — A consistency or availability trade-off you owned**  
- **S:** What system required a CAP choice?  
- **T:** Why did the choice matter to the business?  
- **A:** Which consistency model did you pick and how did you validate it?  
- **R:** What was the outcome (latency, availability, data correctness)?  

**Memory hook**  
> Situation sets the stage. Action shows your thinking. Result proves it worked.

---

## Drill prep (Week 3)

| Drill | Goal | Status |
|-------|------|--------|
| Global fraud scorer | Apply CAP + consistency + caching to a real-time ML service | To drill |
| Real-time recommendation feed | Apply async messaging + load balancing to a fan-out service | To drill |

**Say this in interview**  
*"Before I pick a database or cache, I’ll state the CAP choice, quantify the latency budget, and name the consistency model for each data flow."*

---

## Common interview traps to avoid

1. Saying “we’ll use Cassandra for everything” without naming the consistency level or partition key.
2. Ignoring network partitions — every distributed system will partition; state your CP/AP choice explicitly.
3. Recommending a cache without an invalidation strategy (stale data = silent correctness bugs).
4. Suggesting synchronous cross-service calls in a fan-out (latency adds up; one slow dependency kills the whole request).
5. Designing for 100x scale on day one (over-engineering; start simple, add sharding/replication when metrics demand it).

---

## Quick revision card

| Concept | One-liner |
|---------|-----------|
| CAP theorem | Under partition: Consistency or Availability — never both |
| Strong vs eventual | Strong = simple but slow; eventual = fast but stale |
| Load balancing | Consistent hashing minimizes rebalancing on scale |
| Caching | Cut latency; invalidation is the hard part |
| Async messaging | Decouple producers and consumers; accept eventual consistency |
| Database patterns | Read replicas scale reads; sharding scales writes |
| Resilience | Circuit breaker, timeout, retry with backoff, bulkhead |

---

**Next step:** Complete the Numbers I Know sheet, write ADR-002, draft two STAR stories, then run the global fraud scorer and recommendation feed drills using the one-page design template.
