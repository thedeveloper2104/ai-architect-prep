# Week 2 — System Design Method Notes

**Source:** *Machine Learning Design Interview* (Khang Pham, 2022), ch. 1–8  
**Goal:** Interview-ready system design method — one page per drill, ADR-001, Numbers I Know sheet, STAR story prep, plus ML system design chapter reference.

---

## How to use

- Spend **15–20 min per drill**. Work through the method end to end before coding anything.
- Fill in the **Numbers I Know sheet** as you go — it compounds across weeks.
- Write **ADR-001** and **two STAR stories** by end of week.
- Do a **30-min spoken mock** Friday — no notes, out loud.
- Skim the **ML Design Interview chapter reference** below for interview-ready summaries of each chapter.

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

## ML Design Interview book — chapter reference (Khang Pham, 2022)

Original interview-ready summaries — no verbatim copyright text. Use these as quick refreshers before system design interviews.

### Chapter 1 · Machine Learning Primer

**Gist:** Review of commonly used ML techniques from industry, focused on application rather than theory.

**Key topics**
- **Feature selection & engineering:** One-hot encoding (good for medium cardinality, bad for tree models with many levels), mean encoding, feature hashing (bounded dimensionality), cross features (combine multiple features).
- **Embedding:** Entity embedding for sparse categorical features; two ways to train — pre-trained (using engagement data) and co-trained (jointly with the model, e.g. two-tower network). Challenge: selecting label data for training entity embedding.
- **Data partitioning:** Partition Parquet/ORC by time (year → month) for efficiency, parallel/distributed training.
- **Handling imbalance:** Class weights in loss function, naive resampling, SMOTE (synthetic minority oversampling).
- **Metrics:** Regression (MAE, MSE, Huber, quantile loss), classification (cross entropy, focal loss, hinge loss), forecast metrics (MAPE, SMAPE), online vs offline metrics.
- **Training pipeline:** Columnar formats (Parquet, Avro, ORC, tfrecord), data partitioning, batch ETL, model store.

**Say this in interview**  
*"For sparse categorical features, I'd use entity embedding trained with a two-tower network on engagement data — it scales better than one-hot encoding for high-cardinality features."*

---

### Chapter 2 · Common Recommendation System Components

**Gist:** Recommendation systems typically consist of three stages: candidate generation, ranking (scoring), and re-ranking.

**Key topics**
- **Candidate generation:** Reduce billions of candidates to hundreds/thousands (e.g., YouTube reduces billions of videos to hundreds/thousands).
- **Ranking/scoring:** Score and rank the smaller candidate list with a more precise model; select top ~10 items to display.
- **Re-ranking:** Remove disliked items, boost fresher content, ensure diversity/freshness/fairness.
- **Two-tower embedding:** Left tower encodes (user, context), right tower encodes items; score with dot product; train as multi-class classification with softmax.
- **Embedding training examples:** Instagram user embedding (personalized recommendations), Pinterest visual embedding (image search), DoorDash store embedding, YouTube two-tower retrieval.

**Say this in interview**  
*"I'd structure the recommendation system as three stages — candidate generation to scale down, ranking to score precisely, and re-ranking for diversity and freshness."*

---

### Chapter 3 · YouTube Video Recommendations

**Gist:** End-to-end design of YouTube's "Watch Next" video recommendation system.

**Key topics**
- **Problem:** Maximize user engagement while recommending new content types.
- **Metrics:** Offline — precision, recall, ranking loss, log loss. Online — A/B testing, CTR, watch time, conversion rate.
- **Requirements:** Low latency inference (100–200ms), high-throughput training with retraining several times per day, exploration vs exploitation tuning at inference.
- **Architecture:** Two-stage model — candidate generation model (finds relevant videos from watch history) and ranking model (optimizes for view likelihood, logistic regression fit).
- **Scaling:** Candidate generation and ranking as separate services; candidate generation services communicate directly with ranking services to reduce latency (e.g., via kube-flow).
- **Challenges:** Corpus size (hundreds of millions of videos), long-tail problem (sparse feedback for most items).

**Say this in interview**  
*"Split recommendations into candidate generation and ranking services — it lets you deploy, scale, and retrain each independently while keeping inference latency under 200ms."*

---

### Chapter 4 · LinkedIn Feed Ranking

**Gist:** Design personalized LinkedIn feeds to maximize long-term user engagement.

**Key topics**
- **Problem:** Design personalized LinkedIn feeds for long-term engagement.
- **Metrics:** Click probability / CTR; five major activity types (connections, informational, profile, opinion, site-specific).
- **Requirements:** Serve 300M users; feed ranking must return within 50ms; data freshness (avoid showing repetitive activities); online data distribution shift from offline training.
- **Model:** Binary classification with custom loss function (NCE — normalized cross entropy) to be less sensitive to background CTR; retrain incrementally multiple times per day.
- **Evaluation:** Split training/validation; replay evaluation to avoid biased offline evaluation.
- **Scaling:** Scale out application servers with load balancers; scale feed service.

**Say this in interview**  
*"I'd use normalized cross entropy loss to handle background CTR skew, and design for 50ms inference latency with retraining multiple times per day to handle distribution shift."*

---

### Chapter 5 · Ad Click Prediction

**Gist:** Build an ML model to predict if an ad will be clicked (ad CTR prediction).

**Key topics**
- **Problem:** Ad click prediction without focusing on cascade of classifiers.
- **Waterfall model:** Publishers try direct sales first (high CPM), then pass impressions to other networks if unsold.
- **Challenges:** Low latency (ML model must be fast in the waterfall); overspending (serving same ads repeatedly burns campaign budget).
- **Metrics:** Offline — normalized cross entropy (NCE), calibration (expected vs actual clicks). Online — CTR, revenue.
- **Model requirements:** Train on one or six months of recent data; fine-tune existing DL model; handle imbalance with random negative downsampling.
- **Serving:** Standalone model serving service that loads different models and provides ads click probability.
- **Scaling:** Aggregator service distributes candidate list to multiple serving instances; scales out with load balancers.

**Say this in interview**  
*"For ad CTR prediction, I'd use NCE loss to stay insensitive to background CTR, an aggregator service to fan out candidate scoring across instances, and monitor for overspending on campaign budgets."*

---

### Chapter 6 · Airbnb Rental Search Ranking

**Gist:** Sort homes in search results so the most relevant listings appear first.

**Key topics**
- **Problem:** Sort multiple properties in search results for a given location/time query.
- **Scale:** ~100M monthly active users; ~15B observations/year; ~625GB data (six months retained).
- **High-level design:** Application server receives query → search service retrieves candidates from indexing database → ranking service scores each candidate with ML model (binary classification: will user book?).
- **Model architecture:** Two-tower — input is user data + search query + listing data; output is booking probability.
- **Feature engineering:** Geolocation (latitude/longitude), and other listing/user features.
- **Training:** Quantile regression model for delivery-time-style estimation; Kafka for near real-time logs and predictions.

**Say this in interview**  
*"I'd use a two-tower ranking model taking user, query, and listing features to output booking probability, with candidate generation from an indexing database followed by ML re-ranking."*

---

### Chapter 7 · Estimate Food Delivery Time

**Gist:** Build a model to estimate total food delivery time.

**Key topics**
- **Problem:** Estimate total delivery time = pickup time + point-to-point time + drop-off time.
- **Metrics:** Offline — RMSE. Online — A/B testing, RMSE monitoring, customer engagement/retention.
- **Assumptions:** 20M monthly active users, 2M active users, 300K restaurants, 200K drivers, 20M deliveries/year; ~1TB data/month.
- **Model:** Gradient boosted decision trees (GBDT) to predict total delivery time; retrain every few hours (dynamic environment — traffic, weather, game days).
- **Training data:** Historical deliveries (6 months) including delivery data, actual time, store data, orders, customer data, location, parking data.
- **Architecture:** Three services — status service, notification service, estimate delivery time service; scheduler coordinates retraining multiple times per day; Kafka for logs and near real-time predictions.
- **Feature store:** DynamoDB-like key-value store for fast feature lookup; feature pipeline reads from Kafka, transforms, aggregates near real-time statistics.

**Say this in interview**  
*"I'd model delivery time as pickup + point-to-point + drop-off using gradient boosted trees, retrained every few hours, with a feature store for low-latency inference and Kafka for real-time feature pipelines."*

---

### Chapter 8 · Machine Learning Assessment

**Gist:** Practice exam to test ML model concepts — diagnosis and data preparation.

**Key topics**
- 8 multiple choice questions; regression, confidence interval, forecast model, correlation, clustering, data structures, SQL, table optimization.
- Sample question: weather forecast model — optimize for MAE (not MSE or MAPE) when error threshold is in absolute degrees.

**Say this in interview**  
*"When the error tolerance is in absolute units (e.g., ±1.5 degrees), MAE is the right metric — MSE over-penalizes outliers and MAPE breaks with near-zero actuals."*

---

**Next step:** Complete the Numbers I Know sheet, write ADR-001, draft two STAR stories, skim the ML Design Interview chapter reference above, then run the fraud-scoring and batch-churn drills using the one-page design template.
