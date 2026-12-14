# Week 2 — System Design Method Notes

**Source:** *ML System Design Interview* (Xu & Gao), ch. 1–3  
**Goal:** Interview-ready system design method — one page per drill, ADR-001, Numbers I Know sheet, STAR story prep.

---

## How to use

- Spend **15–20 min per drill**. Work through the method end to end before coding anything.
- Fill in the **Numbers I Know sheet** as you go — it compounds across weeks.
- Write **ADR-001** and **two STAR stories** by end of week.
- Do a **30-min spoken mock** Friday — no notes, out loud.

---

## The 7-step system design method

Every design drill follows this order. Do not skip steps.

| Step | Question to answer | Output |
|------|-------------------|--------|
| 1. Clarify | What is the goal? Scale? Latency? Data? Team? Constraints? | Clarify doc |
| 2. NFRs | Which characteristics must we defend? Quantify each. | NFR list |
| 3. Approach | Build vs buy? Model choice? Serving? Data strategy? Don't build what you can buy. | Approach doc |
| 4. Components & data flow | What services, queues, stores, APIs? Draw the flow. | Box-and-arrow diagram |
| 5. Trade-offs | What did we reject and why? | Trade-off table |
| 6. Risks | Scale, cold start, silent failure, compliance, vendor lock-in. | Risk register |
| 7. Decision | v1 choice, biggest accepted risk, how to validate. | One-paragraph decision |

**Memory hook**  
> Clarify → NFRs → Approach → Flow → Trade-offs → Risks → Decision

---

## Numbers I Know sheet (start here)

Back-of-envelope constants you will reuse in every design interview. Fill these in during Week 2.

| Quantity | Estimate | Source / note |
|----------|----------|---------------|
| QPS → concurrency | QPS × avg latency (s) = concurrent requests | Little's Law |
| Tokens / page | ~750–1000 tokens | Typical document page |
| Embedding size | 768–1536 dims | Depends on model |
| Latency stages | Embedding ~50ms; vector search ~20ms; LLM ~200–800ms | Per-stage budget |
| GPU throughput | Varies by model size and batch | Check vendor specs |
| Read:write ratio | 10:1 for content sites; 1:1 for logging | Use case dependent |
| Cache hit rate | 80–95% for hot data | Depends on TTL |

**Memory hook**  
> If you can't estimate it on a napkin, you can't design it.

---

## ADR-001: RAG vs fine-tuning for internal docs

**Decision:** Build internal-doc Q&A with **RAG (retrieval-augmented generation)**, not fine-tuning, for v1.

**Context**  
Internal employees need answers from Confluence, Slack, and Google Docs. The corpus changes weekly. Accuracy and citation matter more than fluency.

**Options considered**

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| RAG | Citations, easy updates, no retraining, cheaper | Retrieval quality limits answers | ✅ Chosen |
| Fine-tuning | Better style, no retrieval step | Expensive to retrain, hallucinates, no citations | ❌ Rejected |
| Hybrid (RAG + fine-tune) | Best of both | Higher complexity, slower to ship | ❌ Deferred to v2 |

**Consequences**  
- Positive: Sources are traceable; updating docs = re-index, not retrain; cost stays low.
- Negative: Answers only as good as retrieval; chunking strategy matters; need eval set.
- Risk: Poor chunking → missed context → wrong answers. Mitigation: 20-question eval set.

**Say this in interview**  
*"I'd choose RAG for internal docs because the source changes weekly and citations matter. Fine-tuning is expensive to retrain and can't show its work."*

---

## STAR story prep (draft 2)

Prepare two STAR stories (Situation, Task, Action, Result) for system design interviews:

**Story 1 — A design you owned end to end**  
- **S:** What system or feature were you responsible for?  
- **T:** What was the scale, constraint, or failure mode?  
- **A:** What did you design, and which trade-offs did you accept?  
- **R:** What was the outcome (latency, cost, reliability)?  

**Story 2 — A design that went wrong**  
- **S:** What broke or missed its SLO?  
- **T:** Why did it matter to the business?  
- **A:** What did you change and how did you validate it?  
- **R:** What was the improvement and what did you learn?  

**Memory hook**  
> Situation sets the stage. Action shows your thinking. Result proves it worked.

---

## Drill prep (Week 2)

| Drill | Goal | Status |
|-------|------|--------|
| Real-time fraud scoring | Apply the 7-step method end to end | See fraud-detection.html (worked example) |
| Batch churn | Apply method to a batch ML pipeline | To drill |

**Say this in interview**  
*"Before I draw boxes, I'll clarify the goal, quantify the NFRs, then pick an approach — and I'll always name what I rejected and why."*

---

## Quick revision card

| Concept | One-liner |
|---------|-----------|
| System design method | Clarify → NFRs → Approach → Flow → Trade-offs → Risks → Decision |
| Numbers I Know | QPS × latency = concurrency; estimate before you architect |
| ADR | One decision, context, options, consequences — immutable record |
| STAR story | Situation → Task → Action → Result |
| RAG vs fine-tune | RAG for changing docs + citations; fine-tune for style + static corpus |

---

**Next step:** Complete the Numbers I Know sheet, write ADR-001, draft two STAR stories, then run the fraud-scoring and batch-churn drills using the one-page design template.
