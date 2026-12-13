/* AI Architect Prep — reusable structured design detail layout (Fraud Detection style)
 *
 * Renders any saved design note (or static worked example) inside the React SPA
 * using the exact /fraud-detection card hierarchy, tables, flow diagram block,
 * green-bordered decision callout, and styling.
 *
 * Props:
 *   eyebrow   string  — small uppercase tag above the h1
 *   title     string  — page <h1>
 *   subtitle  string  — lede paragraph under the h1
 *   chips     ReactNode[]  — metadata pill chips
 *   sections  object — optional; keys clarify/nfrs/approach/flow/tradeoffs/risks/decision
 *   phrases   string[]   — interview cheat phrases (optional card)
 *   nextText  string     — footer "Next:" callout text (HTML allowed)
 *   editUrl   string     — optional "Edit" action button href
 */
import { Link } from 'react-router-dom';

export default function DesignDetailView({
  eyebrow = '',
  title = 'Design',
  subtitle = '',
  chips = [],
  sections = {},
  phrases = [],
  nextText = '',
  editUrl,
  children,
}) {
  const {
    clarify,
    nfrs,
    approach,
    flow,
    tradeoffs,
    risks,
    decision,
  } = sections;

  const table = ({ header, rows, choseCol }) => (
    <table>
      <thead>
        <tr>
          {header.map((h, i) => (
            <th key={i} style={{ width: i === 0 ? '25%' : undefined }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} className={choseCol === j ? 'chose' : undefined}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <section>
      <div className="eyebrow">{eyebrow}</div>
      <h1 id="overview">{title}</h1>
      {subtitle && <p className="lede">{subtitle}</p>}

      {chips.length > 0 && <div className="chips">{chips}</div>}

      {/* 1. Clarify */}
      {clarify && (
        <div className="card" id="clarify">
          <h2 style={{ fontSize: '1.15rem' }}>{clarify.heading || '1. Clarify'}</h2>
          {table(clarify)}
        </div>
      )}

      {/* 2. NFRs */}
      {nfrs && (
        <div className="card" id="nfrs">
          <h2 style={{ fontSize: '1.15rem' }}>{nfrs.heading || '2. NFRs'}</h2>
          {table(nfrs)}
        </div>
      )}

      {/* 3. Approach */}
      {approach && (
        <div className="card" id="approach">
          <h2 style={{ fontSize: '1.15rem' }}>{approach.heading || '3. Choose Approach'}</h2>
          {table(approach)}
        </div>
      )}

      {/* 4. Components & Data Flow */}
      {flow && (
        <div className="card" id="flow">
          <h2 style={{ fontSize: '1.15rem' }}>{flow.heading || '4. Components & Data Flow'}</h2>
          {flow.diagram && <pre>{flow.diagram}</pre>}
          {flow.components && flow.components.length > 0 && (
            <ul>
              {flow.components.map((text, i) => {
                const [label, ...rest] = String(text).split(': ');
                return (
                  <li key={i}>
                    <b>{label}:</b> {rest.join(': ')}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* 5. Trade-offs */}
      {tradeoffs && (
        <div className="card" id="tradeoffs">
          <h2 style={{ fontSize: '1.15rem' }}>{tradeoffs.heading || '5. Trade-offs'}</h2>
          {table(tradeoffs)}
          {tradeoffs.golden && (
            <div className="golden">{tradeoffs.golden}</div>
          )}
        </div>
      )}

      {/* 6. Risks */}
      {risks && (
        <div className="card" id="risks">
          <h2 style={{ fontSize: '1.15rem' }}>{risks.heading || '6. Risks & Failure Modes'}</h2>
          <ul>
            {risks.items.map((text, i) => {
              const [label, ...rest] = String(text).split(': ');
              return (
                <li key={i}>
                  <b>{label}:</b> {rest.join(': ')}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* 7. Decision */}
      {decision && (
        <div className="card" id="decision">
          <h2 style={{ fontSize: '1.15rem' }}>{decision.heading || '7. Decision — One Paragraph'}</h2>
          <blockquote>
            <p>
              {decision.v1 && <><b>v1:</b> {decision.v1} </>}
              {decision.risk && <><b>Biggest accepted risk:</b> {decision.risk} </>}
              {decision.validation && <><b>First validation:</b> {decision.validation}</>}
            </p>
          </blockquote>
        </div>
      )}

      {/* Generic / extra content (e.g. plain-text note body) */}
      {children}

      {/* Interview Cheat Phrases (Fraud Detection only) */}
      {phrases.length > 0 && (
        <div className="card" id="phrases">
          <h2 style={{ fontSize: '1.15rem' }}>Interview Cheat Phrases</h2>
          <ul>
            {phrases.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer callout */}
      {nextText && (
        <div className="callout">{nextText}</div>
      )}

      {/* Edit action bar */}
      {editUrl && (
        <div className="edit-bar" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <a href={editUrl} className="btn primary">
            Edit in Notes
          </a>
          <Link to="/designs" className="btn">
            Back to saved designs
          </Link>
        </div>
      )}
    </section>
  );
}
