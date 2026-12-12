/* AI Architect Prep — Progress: readiness scorecard + 12 weekly checklists.
 *
 * localStorage is the source of truth per device (keys: aia-p1…p8, aia-w1a…w12c = 44 checkboxes).
 * JSON export/import lets you move state between devices. Export filename:
 * ai-architect-progress-YYYY-MM-DD.json, version 1.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';

const READY_KEYS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
const WEEK_KEYS = [
  ['w1a', 'w1b', 'w1c'], ['w2a', 'w2b', 'w2c'], ['w3a', 'w3b', 'w3c'],
  ['w4a', 'w4b', 'w4c'], ['w5a', 'w5b', 'w5c'], ['w6a', 'w6b', 'w6c'],
  ['w7a', 'w7b', 'w7c'], ['w8a', 'w8b', 'w8c'], ['w9a', 'w9b', 'w9c'],
  ['w10a', 'w10b', 'w10c'], ['w11a', 'w11b', 'w11c'], ['w12a', 'w12b', 'w12c']
];
const ALL_KEYS = [...READY_KEYS, ...WEEK_KEYS.flat()];

const WEEKS = [
  { num: '1', title: 'Week 1 · Foundations', items: ['Role map written', '49-term glossary studied', "Hyperscaler chosen and AI services mapped"] },
  { num: '2', title: 'Week 2 · Design method', items: ['One-page design template created', '2 written designs + ADR-001 completed', '30-min spoken mock done + notes logged'] },
  { num: '3', title: 'Week 3 · ML deep dive', items: ['DMLS ch 3, 5, 7, 8, 10 read', 'Recommendation + drift design written', 'ML production-readiness checklist written'] },
  { num: '4', title: 'Week 4 · RAG', items: ['RAG chapters read + demo built', '20-question eval set created', '30-min spoken mock done + notes logged'] },
  { num: '5', title: 'Week 5 · Agents & MCP', items: ['Agent + MCP drill completed', 'Guardrails + tracing added', '"Agent vs deterministic workflow" answer rehearsed'] },
  { num: '6', title: 'Week 6 · Eval & security', items: ['Eval harness built', 'Agent threat model written', '30-min spoken mock done + notes logged'] },
  { num: '7', title: 'Week 7 · Platform & cost', items: ['Multi-tenant platform drill completed', 'Cost model + GPU capacity estimate built', 'Capacity answer within 2× rehearsed'] },
  { num: '8', title: 'Week 8 · Governance & mocks', items: ['Regulated-industry GenAI drill completed', '8–10 STAR stories written', '2 full mocks + Weak-Spot Log cleanup'] },
  { num: '9', title: 'Week 9 · Apply round 1', items: ['3 mocks completed and reviewed', 'Resume rewritten around architecture outcomes', '5 companies researched + first applications/referrals'] },
  { num: '10', title: 'Week 10 · Apply round 2', items: ['2–3 mocks completed, one external', '3–5 tailored applications sent', '10 STAR stories rehearsed out loud'] },
  { num: '11', title: 'Week 11 · Apply round 3', items: ['2–3 timed mocks completed', 'Weak-Spot Log closed or accepted', 'Logistics sorted + 2 company deep dives'] },
  { num: '12', title: 'Week 12 · Light final week', items: ['One light rehearsal only', 'Cheat sheet + 3 questions per company ready', 'Sleep and rest protected'] }
];

const READINESS = [
  '6+ written one-page designs across ML, RAG, agents, platform, governance',
  '5 designs deliverable in 45 min with named trade-offs',
  'Can estimate cost & GPU capacity within 2×',
  '10 STAR stories rehearsed out loud',
  '1 hyperscaler mapped end-to-end for AI workloads',
  '48 question-bank entries rehearsed with answer, trade-off, and probe',
  '5 mocks done by Jan 31 — weeks 2, 4, 6 (30-min) + 2 full in week 8',
  'Weak-Spot Log empty or explicitly accepted'
];

export default function Progress() {
  const [values, setValues] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  useEffect(() => {
    const stored = {};
    ALL_KEYS.forEach(k => { stored[k] = localStorage.getItem(`aia-${k}`) === '1' ? '1' : '0'; });
    setValues(stored);
    setLoaded(true);
  }, []);

  const readyChecked = useMemo(() => READY_KEYS.filter(k => values[k] === '1').length, [values]);
  const weeksDone = useMemo(() => WEEK_KEYS.filter(ks => ks.every(k => values[k] === '1')).length, [values]);

  const toggle = useCallback((key) => {
    const next = values[key] === '1' ? '0' : '1';
    const updated = { ...values, [key]: next };
    setValues(updated);
    localStorage.setItem(`aia-${key}`, next);
  }, [values]);

  const setAll = useCallback((newValues) => {
    setValues(newValues);
    Object.entries(newValues).forEach(([k, v]) => {
      if (k.startsWith('aia-')) localStorage.setItem(k, v);
    });
  }, []);

  const exportProgress = useCallback(() => {
    const payload = {
      app: 'ai-architect-prep',
      version: 1,
      exportedAt: new Date().toISOString(),
      values: { ...values }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-architect-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSyncMsg(`Exported ${Object.keys(values).length} checkboxes. Keep the file private.`);
  }, [values]);

  const importProgress = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const fileValues = data && data.values;
        if (!fileValues || typeof fileValues !== 'object') throw new Error('no values object in file');
        const merged = { ...values };
        let n = 0;
        ALL_KEYS.forEach(k => {
          const key = `aia-${k}`;
          if (fileValues[key] === '1' || fileValues[key] === '0') {
            merged[key] = fileValues[key];
            localStorage.setItem(key, fileValues[key]);
            n++;
          }
        });
        setAll(merged);
        setSyncMsg(`Imported ${n} checkboxes from ${file.name}.`);
      } catch (err) {
        setSyncMsg(`Import failed: ${err.message}`);
      }
    };
    reader.readAsText(file);
  }, [values, setAll]);

  if (!loaded) return null;

  return (
    <section>
      <div className="eyebrow">Target by Jan 31, 2027</div>
      <h1>Progress — readiness & weekly checklists</h1>
      <p className="lede">Weekly checklists track what you did. The readiness scorecard tracks what you can do by Jan 31. Both save in this browser — use Export/Import to move them between devices.</p>

      <section id="readiness">
        <h2>Readiness scorecard</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: '-0.4rem' }}>End-of-core-study outcomes, not weekly tasks. If these are true, you are ready to interview.</p>
        <div className="card">
          <ul className="checklist" id="scorecard">
            {READINESS.map((text, i) => {
              const key = `p${i + 1}`;
              return (
                <li key={i}>
                  <input type="checkbox" id={`p${i + 1}`} checked={values[key] === '1'} onChange={() => toggle(key)} />
                  <label htmlFor={`p${i + 1}`}>{text}</label>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="weeks">
        <div className="eyebrow">One card per week</div>
        <h2>Week-by-week checklists</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: '-0.4rem' }}>Tick items as you finish each week. A week counts as done when all its items are ticked. The top counter updates as you go.</p>
        <div className="grid grid-2">
          {WEEKS.map((week, i) => (
            <div key={i} className={`card week-check ${WEEK_KEYS[i].every(k => values[k] === '1') ? 'done' : ''}`}>
              <h4>{week.title}</h4>
              <ul className="checklist">
                {week.items.map((item, j) => {
                  const key = WEEK_KEYS[i][j];
                  return (
                    <li key={j}>
                      <input type="checkbox" id={key} checked={values[key] === '1'} onChange={() => toggle(key)} />
                      <label htmlFor={key}>{item}</label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '0.9rem' }}>Saved in this browser only. Clearing site data or using private mode resets the ticks; use Export/Import below to move them to another device.</p>
        <div className="card" style={{ marginTop: '1rem' }}>
          <h3>Move progress to another device</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '0 0 0.8rem' }}>Export writes a small JSON file with every tick. Import it on your other laptop or phone to restore the same state. The file contains no personal data beyond checkbox state.</p>
          <div className="sync-row">
            <button className="btn" id="exportBtn" onClick={exportProgress}>⇩ Export progress</button>
            <label className="btn" htmlFor="importFile">⇧ Import progress</label>
            <input type="file" id="importFile" accept="application/json,.json" hidden onChange={e => {
              const file = e.target.files && e.target.files[0];
              if (file) importProgress(file);
              e.target.value = '';
            }} />
          </div>
          <p className="sync-msg" id="syncMsg" role="status" aria-live="polite">{syncMsg}</p>
        </div>
      </section>

      <section id="routine">
        <div className="eyebrow">Final 48 hours</div>
        <h2>Interview week routine</h2>
        <div className="callout" style={{ marginTop: '0.2rem' }}><b>Night before:</b> re-read your cheat sheet + 2 designs, not new material. Sleep is part of the prep.</div>
        <div className="callout"><b>In the room:</b> ask clarifying questions for the first 3–5 minutes, even if the prompt seems clear — goals, users, scale, latency, data, constraints. Then state assumptions, design top-down, name trade-offs aloud, and reserve 5 min for failure modes.</div>
        <div className="callout"><b>Close every design the same way:</b> "The biggest risk is X, and the first thing I'd validate is Y."</div>
      </section>
    </section>
  );
}
