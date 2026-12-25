/* AI Architect Prep — Book Notes, rendered from site-content markdown */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import week1Notes from '../content/01-week1-book-notes.md?raw';
import week2Notes from '../content/04-week2-system-design.md?raw';
import week3Notes from '../content/05-week3-distributed-systems.md?raw';

const H2_STYLE = { fontSize: '1rem', marginBottom: '0.4rem' };

// Stable anchor IDs for named Week 1 sections (chapters are derived from the heading).
const WEEK1_META = {
  'how to use': { id: 'how-to-use', label: 'How to use' },
  'quick revision card (memorize before interviews)': { id: 'revision', label: 'Quick revision card' },
  'common interview traps to avoid': { id: 'traps', label: 'Common interview traps' }
};

// Week 2 sections live on the same page, so they get a week2- prefix.
const WEEK2_META = {
  'how to use': { id: 'week2-how-to-use', label: 'How to use' },
  'the 7-step system design method': { id: 'week2-method', label: 'The 7-step method' },
  'numbers i know sheet (start here)': { id: 'week2-numbers', label: 'Numbers I Know sheet' },
  'adr-001: rag vs fine-tuning for internal docs': { id: 'week2-adr', label: 'ADR-001' },
  'star story prep (draft 2)': { id: 'week2-star', label: 'STAR story prep' },
  'drill prep (week 2)': { id: 'week2-drill', label: 'Drill prep' },
  'quick revision card': { id: 'week2-revision', label: 'Quick revision card' },
  'ml design interview book — chapter reference (khang pham, 2022)': { id: 'book-ref', label: 'ML Design Interview chapters' }
};

// Week 3 sections live on the same page, so they get a week3- prefix.
const WEEK3_META = {
  'how to use': { id: 'week3-how-to-use', label: 'How to use' },
  'distributed system foundations': { id: 'week3-foundations', label: 'Distributed foundations' },
  'numbers i know (distributed systems)': { id: 'week3-numbers', label: 'Numbers I Know' },
  'adr-002: strong vs eventual consistency for the fraud scorer': { id: 'week3-adr', label: 'ADR-002' },
  'star story prep (draft 3)': { id: 'week3-star', label: 'STAR stories' },
  'drill prep (week 3)': { id: 'week3-drill', label: 'Drill prep' },
  'common interview traps to avoid': { id: 'week3-traps', label: 'Interview traps' },
  'quick revision card': { id: 'week3-revision', label: 'Revision card' }
};

// The Week 2 book reference section holds `### Chapter N · Title` blocks; give
// each a stable `chN` anchor so the sidebar can deep-link into the list.
function parseChapterRefs(body) {
  const refs = [];
  const re = /^### Chapter\s+(\d+)\s*·\s*(.+)$/gm;
  let match;
  while ((match = re.exec(body))) {
    refs.push({ id: `ch${match[1]}`, label: `Ch ${match[1]} · ${match[2].trim()}` });
  }
  return refs;
}

function parseSections(md) {
  const parts = md.split(/(?=^## .+)/m);
  const preamble = parts[0].trim();
  const sections = parts.slice(1).map(block => {
    const match = block.match(/^## (.+)$/m);
    const heading = match ? match[1].trim() : '';
    let body = block.replace(/^## .+$/m, '').trim();
    let nextStep = '';
    // Pull the trailing "**Next step:** …" paragraph into its own anchored section.
    const nextMatch = body.match(/\n+---\n+\*\*Next step:\*\*\s*([\s\S]+)$/);
    if (nextMatch) {
      body = body.slice(0, nextMatch.index).trim();
      nextStep = nextMatch[1].trim();
    }
    return { heading, body, nextStep };
  });
  // The trailing "Next step" paragraph is stored on whichever section it follows.
  const nextStep = sections.reduce((acc, sec) => sec.nextStep || acc, '');
  return { preamble, sections, nextStep };
}

// Reading order within each week (shared by the main column and the sidebar):
// 1) book reading → 2) other reading → 3) interview traps → 4) drills/exercises → 5) revision.
function bucketOf(heading) {
  const key = heading.toLowerCase();
  // Book chapters ("Chapter 1 — Introduction", "Chapter 2 · Machine Learning Primer").
  if (/^chapter\s+\d+/i.test(heading)) return 1;
  // Week 2's "ML Design Interview book — chapter reference" holds the chapter subsections.
  if (key.includes('ml design interview book')) return 1;
  if (key.includes('traps')) return 3;
  if (key.includes('drill') || key.includes('exercise')) return 4;
  if (key.includes('revision')) return 5;
  // Everything else is non-book reading: how-to, method, numbers, ADR, STAR, preamble.
  return 2;
}

function orderSections(sections) {
  const buckets = [[], [], [], [], []];
  sections.forEach(sec => buckets[bucketOf(sec.heading) - 1].push(sec));
  return buckets.flat();
}

function sectionMeta(heading, overrides) {
  const key = heading.toLowerCase();
  if (overrides[key]) return overrides[key];
  const chapter = heading.match(/^Chapter\s+(\d+)/i);
  if (chapter) {
    return { id: `chapter-${chapter[1]}`, label: heading };
  }
  const slug = key.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return { id: slug, label: heading };
}

export default function BookNotes() {
  const w1 = useMemo(() => parseSections(week1Notes), []);
  const w2 = useMemo(() => parseSections(week2Notes), []);
  const w3 = useMemo(() => parseSections(week3Notes), []);
  const w1Ordered = useMemo(() => orderSections(w1.sections), [w1]);
  const w2Ordered = useMemo(() => orderSections(w2.sections), [w2]);
  const w3Ordered = useMemo(() => orderSections(w3.sections), [w3]);
  const [activeId, setActiveId] = useState('overview');
  const [openWeeks, setOpenWeeks] = useState(() => new Set(['overview']));
  const lastScrolledActiveId = useRef(null);

  const scrollActiveIntoView = () => {
    if (typeof document === 'undefined') return;
    const link = document.querySelector(`.side a[href="#${activeId}"], .side button[aria-controls="${activeId}-sub"]`);
    if (!link) return;
    const weekSub = link.closest('.week-sub');
    if (weekSub && weekSub.classList.contains('collapsed')) {
      // Only auto-open when the active section changes; otherwise a user
      // collapsing the active week would be immediately reopened.
      if (lastScrolledActiveId.current === activeId) return;
      const weekId = weekSub.id.replace(/-sub$/, '');
      setOpenWeeks(prev => {
        if (prev.has(weekId)) return prev;
        const next = new Set(prev);
        next.add(weekId);
        return next;
      });
      // The effect re-runs once openWeeks updates and scrolls the visible link.
      return;
    }
    const container = document.querySelector('.book-notes-side');
    if (!container) return;
    const linkRect = link.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    // Center the active link within the visible sidebar container.
    const offset = linkRect.top - containerRect.top + container.scrollTop;
    container.scrollTop = offset - containerRect.height / 2 + linkRect.height / 2;
    lastScrolledActiveId.current = activeId;
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const rafId = window.requestAnimationFrame(scrollActiveIntoView);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeId, openWeeks]);

  const toggleWeek = (id) => {
    setOpenWeeks(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const weeks = useMemo(() => {
    // Sidebar mirrors the main-content order (book → other reading → traps → drill → revision).
    const week1Items = w1Ordered.map(sec => sectionMeta(sec.heading, WEEK1_META));
    if (w1.nextStep) {
      week1Items.push({ id: 'next-step', label: 'Next step' });
    }
    const week2Items = w2Ordered.map(sec => {
      const meta = sectionMeta(sec.heading, WEEK2_META);
      if (meta.id === 'book-ref') {
        return { ...meta, children: parseChapterRefs(sec.body) };
      }
      return meta;
    });
    if (w2.nextStep) {
      week2Items.push({ id: 'week2-next-step', label: 'Next step' });
    }
    const week3Items = w3Ordered.map(sec => sectionMeta(sec.heading, WEEK3_META));
    if (w3.nextStep) {
      week3Items.push({ id: 'week3-next-step', label: 'Next step' });
    }
    return [
      { id: 'overview', label: 'Week 1', items: week1Items },
      { id: 'week2-overview', label: 'Week 2', items: week2Items },
      { id: 'week3-overview', label: 'Week 3', items: week3Items }
    ];
  }, [w1, w2, w3, w1Ordered, w2Ordered, w3Ordered]);

  const navTargets = useMemo(() => {
    const ids = [];
    weeks.forEach(week => {
      ids.push(week.id);
      week.items.forEach(item => {
        ids.push(item.id);
        (item.children || []).forEach(child => ids.push(child.id));
      });
    });
    return ids;
  }, [weeks]);

  useEffect(() => {
    const getTargets = () => navTargets
      .map(id => document.getElementById(id))
      .filter(Boolean);
    if (!getTargets().length) return;

    const getHeaderOffset = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
      const parsed = parseFloat(raw);
      return (Number.isFinite(parsed) ? parsed : 84) + 12;
    };

    const computeActiveId = () => {
      const targets = getTargets();
      if (!targets.length) return;
      const offset = getHeaderOffset();
      // Bottom of page: keep the last section highlighted.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let active = targets[0].id;
      if (atBottom) {
        active = targets[targets.length - 1].id;
      } else {
        let bestTop = -Infinity;
        let found = false;
        for (const target of targets) {
          const top = target.getBoundingClientRect().top;
          if (top <= offset + 1 && top > bestTop) {
            bestTop = top;
            active = target.id;
            found = true;
          }
        }
        if (!found) active = targets[0].id;
      }
      setActiveId(prev => (prev === active ? prev : active));
    };

    let rafId = 0;
    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeActiveId();
      });
    };

    // Sync immediately on mount (covers reloads / deep links already scrolled).
    computeActiveId();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('hashchange', scheduleUpdate);

    // Observer acts as an additional trigger; the rAF scroll handler is the source of truth.
    let spy;
    if (typeof IntersectionObserver !== 'undefined') {
      spy = new IntersectionObserver(scheduleUpdate, { rootMargin: '-100px 0px -70% 0px' });
      getTargets().forEach(target => spy.observe(target));
    }

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('hashchange', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (spy) spy.disconnect();
    };
  }, [navTargets]);

  return (
    <section className="book-notes-shell">
      <aside className="book-notes-side">
        <nav className="side" aria-label="On this page">
          <div className="side-label">On this page</div>
          {weeks.map((week) => {
            const weekActive = activeId === week.id;
            const hasActiveChild = week.items.some(item => (
              item.id === activeId || (item.children || []).some(child => child.id === activeId)
            ));
            const isOpen = openWeeks.has(week.id);
            const subId = `${week.id}-sub`;
            return (
              <div className="week-group" key={week.id}>
                <button
                  type="button"
                  className={`week-title${isOpen ? ' open' : ''}${hasActiveChild ? ' current' : ''}`}
                  aria-expanded={isOpen}
                  aria-controls={subId}
                  aria-current={weekActive ? 'location' : undefined}
                  onClick={() => toggleWeek(week.id)}
                >
                  <span className="caret" aria-hidden="true">▸</span>
                  <span>{week.label}</span>
                </button>
                <div
                  id={subId}
                  className={`week-sub${isOpen ? '' : ' collapsed'}`}
                  hidden={!isOpen}
                >
                  {week.items.map(item => (
                    <Fragment key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`sub${activeId === item.id ? ' active' : ''}`}
                        aria-current={activeId === item.id ? 'location' : undefined}
                      >
                        {item.label}
                      </a>
                      {(item.children || []).map(child => (
                        <a
                          key={child.id}
                          href={`#${child.id}`}
                          className={`sub sub2${activeId === child.id ? ' active' : ''}`}
                          aria-current={activeId === child.id ? 'location' : undefined}
                        >
                          {child.label}
                        </a>
                      ))}
                    </Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="book-notes-main">
        {/* Week 1 */}
        <div className="eyebrow">Week 1 · study companion</div>
        <h1 id="overview">Fundamentals of Software Architecture — Ch 1–7 Notes</h1>
        <p className="lede">
          Source: Mark Richards &amp; Neal Ford, O’Reilly 2020. Local copy in <code>books/</code> (private, not deployed). These are original interview-ready summaries — no verbatim copyright text.
        </p>
        <div className="chips">
          <span className="chip"><b>Source:</b> book notes</span>
          <span className="chip"><b>Chapters:</b> 1–7</span>
          <span className="chip"><b>Time:</b> 15 min / chapter</span>
        </div>
        <div className="callout"><b>How to use:</b> 15 min per chapter. Memorize the <b>interview line</b>; skim the PDF only if something is unclear. Bring these lines into your Week 1–2 design drills.</div>
        <div dangerouslySetInnerHTML={{ __html: marked.parse(w1.preamble) }} className="intro" />
        {w1Ordered.map((sec, i) => {
          const isChapter = /^Chapter /.test(sec.heading);
          const html = marked.parse(sec.body);
          const id = sectionMeta(sec.heading, WEEK1_META).id;
          return (
            <div key={`w1-${i}`} className={isChapter ? 'chapter' : 'card'}>
              {isChapter ? (
                <h3 id={id}>{sec.heading}</h3>
              ) : (
                <h2 style={H2_STYLE} id={id}>{sec.heading}</h2>
              )}
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          );
        })}
        {w1.nextStep && (
          <div className="card">
            <h2 style={H2_STYLE} id="next-step">Next step</h2>
            <div dangerouslySetInnerHTML={{ __html: marked.parse(w1.nextStep) }} />
          </div>
        )}

        {/* Week 2 */}
        <div className="eyebrow">Week 2 · system design method</div>
        <h1 id="week2-overview">System Design Method</h1>
        <p className="lede">
          Source: <em>ML System Design Interview</em> (Xu &amp; Gao), ch. 1–3. Original interview-ready notes — no verbatim copyright text. Dec 14–20, 2026.
        </p>
        <div className="chips">
          <span className="chip"><b>Source:</b> book notes</span>
          <span className="chip"><b>Topic:</b> System design method</span>
          <span className="chip"><b>Time:</b> 1 week</span>
        </div>
        <div className="callout"><b>How to use:</b> 15–20 min per drill. Fill in the <b>Numbers I Know</b> sheet as you go. Write <b>ADR-001</b> and <b>two STAR stories</b> by end of week. Do a 30-min spoken mock Friday — no notes, out loud.</div>
        <div dangerouslySetInnerHTML={{ __html: marked.parse(w2.preamble) }} className="intro" />
        {w2Ordered.map((sec, i) => {
          const isChapter = /^Chapter /.test(sec.heading);
          const id = sectionMeta(sec.heading, WEEK2_META).id;
          let html = marked.parse(sec.body);
          if (id === 'book-ref') {
            html = html.replace(/<h3>Chapter\s+(\d+)\b/g, '<h3 id="ch$1">Chapter $1');
          }
          return (
            <div key={`w2-${i}`} className={isChapter ? 'chapter' : 'card'}>
              {isChapter ? (
                <h3 id={id}>{sec.heading}</h3>
              ) : (
                <h2 style={H2_STYLE} id={id}>{sec.heading}</h2>
              )}
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          );
        })}
        {w2.nextStep && (
          <div className="card">
            <h2 style={H2_STYLE} id="week2-next-step">Next step</h2>
            <div dangerouslySetInnerHTML={{ __html: marked.parse(w2.nextStep) }} />
          </div>
        )}

        {/* Week 3 */}
        <div className="eyebrow">Week 3 · distributed system foundations</div>
        <h1 id="week3-overview">Distributed System Foundations</h1>
        <p className="lede">
          Original interview-ready notes — draws on Kleppmann’s <em>Designing Data-Intensive Applications</em> concepts and the ML Design Interview case studies. Dec 21–27, 2026.
        </p>
        <div className="chips">
          <span className="chip"><b>Source:</b> book notes</span>
          <span className="chip"><b>Topic:</b> Distributed system foundations</span>
          <span className="chip"><b>Time:</b> 1 week</span>
        </div>
        <div className="callout"><b>How to use:</b> 15–20 min per pattern. Draw the box-and-arrow diagram before reading trade-offs. Write <b>ADR-002</b> and <b>two STAR stories</b> by end of week. Run the distributed drills using the one-page design template.</div>
        <div dangerouslySetInnerHTML={{ __html: marked.parse(w3.preamble) }} className="intro" />
        {w3Ordered.map((sec, i) => {
          const isChapter = /^Chapter /.test(sec.heading);
          const id = sectionMeta(sec.heading, WEEK3_META).id;
          const html = marked.parse(sec.body);
          return (
            <div key={`w3-${i}`} className={isChapter ? 'chapter' : 'card'}>
              {isChapter ? (
                <h3 id={id}>{sec.heading}</h3>
              ) : (
                <h2 style={H2_STYLE} id={id}>{sec.heading}</h2>
              )}
              <div dangerouslySetInnerHTML={{ __html: html }} />
            </div>
          );
        })}
        {w3.nextStep && (
          <div className="card">
            <h2 style={H2_STYLE} id="week3-next-step">Next step</h2>
            <div dangerouslySetInnerHTML={{ __html: marked.parse(w3.nextStep) }} />
          </div>
        )}
      </div>
    </section>
  );
}
