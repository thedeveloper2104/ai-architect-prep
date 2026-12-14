/* AI Architect Prep — Book Notes, rendered from site-content markdown */
import { Fragment, useEffect, useMemo, useState } from 'react';
import { marked } from 'marked';
import week1Notes from '../content/01-week1-book-notes.md?raw';
import week2Notes from '../content/04-week2-system-design.md?raw';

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
  'quick revision card': { id: 'week2-revision', label: 'Quick revision card' }
};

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
  return { preamble, sections };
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
  const [activeId, setActiveId] = useState('overview');

  const navSections = useMemo(() => {
    const list = [
      { id: 'overview', label: 'Overview', group: 'week1' },
      ...w1.sections.map(sec => ({ ...sectionMeta(sec.heading, WEEK1_META), group: 'week1' }))
    ];
    if (w1.nextStep) {
      list.push({ id: 'next-step', label: 'Next step', group: 'week1' });
    }
    list.push({ id: 'week2-overview', label: 'Week 2 overview', group: 'week2' });
    w2.sections.forEach(sec => {
      list.push({ ...sectionMeta(sec.heading, WEEK2_META), group: 'week2' });
    });
    if (w2.nextStep) {
      list.push({ id: 'week2-next-step', label: 'Next step', group: 'week2' });
    }
    return list;
  }, [w1, w2]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const targets = navSections
      .map(sec => document.getElementById(sec.id))
      .filter(Boolean);
    if (!targets.length) return;
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveId(entry.target.id);
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    targets.forEach(target => spy.observe(target));
    return () => spy.disconnect();
  }, [navSections]);

  return (
    <section className="book-notes-shell">
      <aside className="book-notes-side">
        <nav className="side" aria-label="On this page">
          <div className="side-label">On this page</div>
          {navSections.map((sec, i) => (
            <Fragment key={sec.id}>
              {sec.group === 'week2' && i > 0 && (
                <div className="side-label" style={{ paddingTop: '0.75rem' }}>Week 2</div>
              )}
              <a
                href={`#${sec.id}`}
                className={activeId === sec.id ? 'active' : undefined}
                aria-current={activeId === sec.id ? 'location' : undefined}
              >
                {sec.label}
              </a>
            </Fragment>
          ))}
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
        {w1.sections.map((sec, i) => {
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
        {w2.sections.map((sec, i) => {
          const isChapter = /^Chapter /.test(sec.heading);
          const html = marked.parse(sec.body);
          const id = sectionMeta(sec.heading, WEEK2_META).id;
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
      </div>
    </section>
  );
}
