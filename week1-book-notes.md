# Week 1 Book Notes — Fundamentals of Software Architecture (Ch 1–7)

**Source:** Mark Richards & Neal Ford, O’Reilly 2020  
**Local copy:** `books/` folder (private, not deployed)  
**Goal:** Interview-ready summary — no deep reading needed. Each chapter = one gist + key terms + one interview line.

---

## How to use
- Spend **15 min per chapter**. Read the gist, memorize the **interview line**, skim the PDF only if something is unclear.
- Bring the **interview lines** into your Week 1–2 design drills.

---

## Chapter 1 — Introduction

**One-line gist**  
Software architecture is the structure of a system, its key characteristics, the hard-to-change decisions, and the principles that guide them — not just diagrams.

**Key concepts**
- **Architecture = structure + characteristics + decisions + principles**
- An architect owns **breadth**, not just depth; developers own depth.
- Decisions that are **expensive to change later** are architectural.
- An architect touches: engineering practices, operations/DevOps, and design.

**Memory hook**  
> If reversing it takes a sprint or more, it’s architecture.

**Say this in interview**  
*"I treat architecture as the set of decisions that are costly to undo — structure, characteristics, and principles — not just boxes and lines."*

---

## Chapter 2 — Architectural Thinking

**One-line gist**  
Architects think in trade-offs, assumptions, and first principles — never blindly copy a pattern.

**Key concepts**
- **Trade-offs are the core of architecture.** Every benefit has a cost.
- Avoid “architecture by buzzword” (e.g., “we need microservices because everyone has them”).
- **Architecture characteristics** (NFRs) drive technical decisions.
- Distinguish **architectural** decisions (hard to reverse) from **design** decisions (easy to reverse).
- Think in **coupling** (dependency between modules) and **cohesion** (how well a module holds together).

**Memory hook**  
> Pattern first = cargo cult. Principle first = architecture.

**Say this in interview**  
*"Before choosing a pattern, I list the characteristics that matter most and the trade-offs I’m willing to accept."*

---

## Chapter 3 — Modularity

**One-line gist**  
Break the system into modules that are easy to understand, change, and reuse — high cohesion inside, low coupling outside.

**Key concepts**
- **Cohesion:** elements within a module belong together (functional, sequential, communicational, temporal, procedural, logical, coincidental — worst to best).
- **Coupling:** how tightly modules depend on each other (content, common, external, control, stamp, data — worst to best).
- **Granularity:** too coarse = monolith; too fine = distributed mess.
- Modules should be **composable** and **reusable**, not just split for the sake of splitting.

**Memory hook**  
> High cohesion, low coupling — everything else is commentary.

**Say this in interview**  
*"I’d split by business capability, not by technical layer, so each module owns its data and behavior."*

---

## Chapter 4 — Architecture Characteristics Defined

**One-line gist**  
Characteristics are the cross-cutting quality constraints (NFRs) that shape every design decision.

**Key concepts**
- **Operational characteristics:** availability, performance, scalability, reliability, recoverability, observability.
- **Structural characteristics:** configurability, extensibility, installability, portability, etc.
- **Domain requirements** = what the system does; **characteristics** = how well it does it.
- Characteristics are **cross-cutting** — they touch many components, not one feature.

**Memory hook**  
> Features deliver value. Characteristics protect value.

**Say this in interview**  
*"A feature is a user story; a characteristic is an SLO we must defend under load."*

---

## Chapter 5 — Identifying Architecture Characteristics

**One-line gist**  
Elicit, quantify, and prioritize characteristics from stakeholders before designing anything.

**Key concepts**
- Sources: stakeholder interviews, existing systems, business goals, regulations, SLAs.
- **Quantify everything:** “fast” → p99 < 200ms; “reliable” → 99.9% monthly uptime.
- Prioritize ruthlessly — you cannot maximize all characteristics simultaneously.
- Map characteristics to specific **architecture decisions** (database, sync/async, monolith vs services).
- Document assumptions explicitly.

**Memory hook**  
> Unquantified = not a requirement, just a wish.

**Say this in interview**  
*"I’d ask leadership to rank the top three characteristics, then design around those first."*

---

## Chapter 6 — Measuring and Governing Architecture Characteristics

**One-line gist**  
You can’t govern what you can’t measure — use fitness functions to verify characteristics continuously.

**Key concepts**
- **Fitness function:** an automated test/assertion that verifies an architecture characteristic (e.g., “p99 latency < 200ms under 1k RPS”).
- Types: atomic vs holistic; triggered vs continuous; static vs dynamic.
- **Governance:** enforce standards without becoming a bottleneck (ADRs, architecture reviews, guardrails).
- Monitoring + alerting + dashboards = observable characteristics.
- Governance should say “here’s the guardrail,” not “wait for my approval on every PR.”

**Memory hook**  
> Fitness function = unit test for architecture.

**Say this in interview**  
*"I’d encode our SLOs as fitness functions in CI so violations fail the build, not production."*

---

## Chapter 7 — Scope of Architecture Characteristics

**One-line gist**  
Characteristics have different scopes — broad ones govern the whole system, narrow ones live inside a component — and scope decides who owns the decision.

**Key concepts**
- **Broad scope:** security, availability, performance — affect the whole system; need centralized governance.
- **Narrow scope:** database naming, API versioning style, logging format — affect one component; team-level ownership.
- Scope determines **decision rights**: broad = architect/lead; narrow = team.
- Misaligning scope causes bottlenecks (architect reviewing every SQL query) or chaos (every team picking its own auth).

**Memory hook**  
> Broad = system-wide = architect decides. Narrow = component = team decides.

**Say this in interview**  
*"I’d centralize security and availability guardrails, but let teams own their internal data models."*

---

## Quick revision card (memorize before interviews)

| Concept | One-liner |
|---|---|
| Architecture | Decisions hard to reverse |
| Architectural thinking | Trade-offs first, patterns second |
| Modularity | High cohesion, low coupling |
| Characteristics | Cross-cutting NFRs, not features |
| Identifying | Quantify or discard |
| Measuring | Fitness functions in CI |
| Scope | Broad = architect, narrow = team |

---

## Common interview traps to avoid

1. Choosing microservices “for scalability” without naming the cost (operational complexity, distributed transactions).
2. Saying “99.9% availability” without defining how it’s measured or who pays for it.
3. Designing a “perfect” system a 3-person team can’t operate.
4. Skipping failure modes — always name what breaks first.
5. Treating compliance as a checkbox instead of a design constraint (GDPR, residency, audit).

---

**Next step:** Use these lines in your Week 1 & Week 2 design drills (fraud scoring, churn batch, retailer recommendations).
