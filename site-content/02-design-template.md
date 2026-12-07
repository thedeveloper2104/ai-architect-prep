# AI System Design Template — One Pager

**Use for:** ML, GenAI, LLM, recommendation, fraud, platform design questions  
**Time:** 45 min total (Clarify 10 → NFRs 5 → Design 15 → Trade-offs 10 → Decision 5)  
**Output:** Fits on one page / whiteboard

---

## 1. Clarify — Ask before you design

| Area | Questions to ask |
|---|---|
| **Goal** | What business metric moves? (CTR, conversion, revenue, fraud caught, latency) |
| **Scale** | QPS, DAU/MAU, data volume, peak vs average |
| **Latency** | p50 / p99 target? Real-time or batch? |
| **Data** | What exists? Labels? History? PII? EU residency? |
| **Team & Budget** | Headcount, skills, spend ceiling, build vs buy appetite |
| **Constraints** | Compliance, latency, cost, vendor limits, cold start |

> Write down **5–8 clarifying questions** before drawing anything.

---

## 2. Define NFRs — Quantify

| NFR | Target | Why |
|---|---|---|
| Latency | p99 < ___ ms | User feel / SLA |
| Availability | 99.____ % | Cost of downtime |
| Freshness | Real-time / hourly / daily | Staleness cost |
| Cost | $___ / month | Budget ceiling |
| Privacy / compliance | GDPR / residency / PII | Legal risk |
| Scalability | ___ QPS / ___ users | Growth headroom |
| Accuracy | AUC / F1 / hit-rate @ K | Business value |

---

## 3. Choose Approach

| Decision | Option A | Option B | You chose | Because |
|---|---|---|---|---|
| Model type | Rules / classical ML | LLM / fine-tune | | |
| Serving | Batch | Real-time / streaming | | |
| Build vs buy | Custom | Managed service (SageMaker / Vertex / RAG-as-service) | | |
| Data | Feature store | Raw DB / vector DB | | |
| What you **don't** build in v1 | | | | |

---

## 4. Components & Data Flow

```
[ Client / Event ] → [ Ingestion / API Gateway ] → [ Feature / Retrieval ]
                                                       ↓
                                              [ Model / LLM / Agent ]
                                                       ↓
                                              [ Serving / Cache ] → [ User ]
                                                       ↓
                                              [ Feedback / Logging ] → [ Monitor / Retrain ]
```

List components below the diagram:
- **Ingestion:** ____________________
- **Feature / Retrieval:** ____________________
- **Model / Serving:** ____________________
- **Feedback loop:** ____________________

---

## 5. Trade-offs — Name at least 3

| Decision | Chose | Rejected | Because (cost vs benefit) |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

**Golden rule:** Every "chose" needs a "because" that names what you gave up.

---

## 6. Risks & Failure Modes

- **At scale:** What breaks at peak QPS?
- **Cold start:** New users / new items / new model version?
- **Silent failure:** Model degrades, drift, bad embeddings — how detected?
- **Compliance:** PII, residency, audit trail, right to erasure.
- **Vendor / lock-in:** Single cloud? Proprietary model? Exit cost?

---

## 7. Decision — One Paragraph

> **v1:** Build __________ using __________, serve via __________, store in __________.  
> **Biggest accepted risk:** __________.  
> **First validation:** Ship __________, measure __________, expand if __________.

---

## Interview Cheat Phrases

- "Given the team size, I'd choose __________ over __________ because __________."
- "The trade-off here is __________ vs __________; I accept __________ because __________."
- "If we had more time, I'd validate __________ by doing __________."
- "The biggest risk is __________; I'd monitor it with __________."

---

**Copy this into your notes doc and fill it for every practice design.**
