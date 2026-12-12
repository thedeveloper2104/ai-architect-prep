/* AI Architect Prep — Book Notes, rendered from site-content markdown */
import { useMemo } from 'react';
import { marked } from 'marked';
import week1Notes from '../content/01-week1-book-notes.md?raw';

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
  const { preamble, sections } = useMemo(() => parseSections(week1Notes), []);

  return (
    <section>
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

      <div dangerouslySetInnerHTML={{ __html: marked.parse(preamble) }} className="intro" />

      {sections.map((sec, i) => {
        const isChapter = /^Chapter /.test(sec.heading);
        const html = marked.parse(sec.body);
        return (
          <div key={i} className={isChapter ? 'chapter' : 'card'}>
            {isChapter ? (
              <h3 id={sec.heading.toLowerCase().replace(/\s+/g, '-')}>{sec.heading}</h3>
            ) : (
              <h2 style={{ fontSize: '1rem', marginBottom: '0.4rem' }} id={sec.heading.toLowerCase().replace(/\s+/g, '-')}>{sec.heading}</h2>
            )}
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        );
      })}
    </section>
  );
}
