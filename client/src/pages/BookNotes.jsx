/* AI Architect Prep — Book Notes, rendered from site-content markdown */
import { useMemo } from 'react';
import { marked } from 'marked';
import week1Notes from '../content/01-week1-book-notes.md?raw';
import week2Notes from '../content/04-week2-system-design.md?raw';

function parseSections(md) {
  const parts = md.split(/(?=^## .+)/m);
  const preamble = parts[0].trim();
  const sections = parts.slice(1).map(block => {
    const match = block.match(/^## (.+)$/m);
    const heading = match ? match[1].trim() : '';
    const body = block.replace(/^## .+$/m, '').trim();
    return { heading, body };
  });
  return { preamble, sections };
}

export default function BookNotes() {
  const w1 = useMemo(() => parseSections(week1Notes), []);
  const w2 = useMemo(() => parseSections(week2Notes), []);

  return (
    <section>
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
        return (
          <div key={`w1-${i}`} className={isChapter ? 'chapter' : 'card'}>
            {isChapter ? (
              <h3 id={sec.heading.toLowerCase().replace(/\\s+/g, '-')}>{sec.heading}</h3>
            ) : (
              <h2 style={{ fontSize: '1rem', marginBottom: '0.4rem' }} id={sec.heading.toLowerCase().replace(/\\s+/g, '-')}>{sec.heading}</h2>
            )}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        );
      })}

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
        return (
          <div key={`w2-${i}`} className={isChapter ? 'chapter' : 'card'}>
            {isChapter ? (
              <h3 id={sec.heading.toLowerCase().replace(/\\s+/g, '-')}>{sec.heading}</h3>
            ) : (
              <h2 style={{ fontSize: '1rem', marginBottom: '0.4rem' }} id={sec.heading.toLowerCase().replace(/\\s+/g, '-')}>{sec.heading}</h2>
            )}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        );
      })}
    </section>
  );
}
