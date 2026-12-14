/* AI Architect Prep — Notes: design-notes editor with 7-section template */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, Link, useParams } from 'react-router-dom';
import { notesApi } from '../api';
import { useDesigns } from '../context/DesignsContext';

/* Default flow diagram text shipped with a new note (same as the static page) */
const FLOW_DIAGRAM_DEFAULT = `[ Client / POS / App ] → [ API Gateway / Auth ] → [ Ingestion (Kafka / Kinesis) ]
                                                       ↓
                                               [ Stream Processing ]
                                                       ↓
                                               [ Feature Store ]
                                                       ↓
                                               [ Rules Engine ]
                                                       ↓
                                               [ Model Server ]
                                                       ↓
                                               [ Scoring Aggregator ]
                                                       ↓
                                               [ Decision: Approve / Review / Decline ] → [ User ]
                                                       ↓
                                               [ Feedback ]
                                                       ↓
                                               [ Monitoring]`;

const SECTIONS = [
  { key: 'clarify', title: '1. Clarify — Ask before you design', id: 'c1' },
  { key: 'nfrs', title: '2. Define NFRs — Quantify', id: 'c2' },
  { key: 'approach', title: '3. Choose Approach', id: 'c3' },
  { key: 'flow', title: '4. Components & Data Flow', id: 'c4' },
  { key: 'tradeoffs', title: '5. Trade-offs — Name at least 3', id: 'c5' },
  { key: 'risks', title: '6. Risks & Failure Modes', id: 'c6' },
  { key: 'decision', title: '7. Decision — One paragraph', id: 'c7' }
];

// Field definitions: section → [{ key, label, hint, multiline, rows }]
const FIELDS = {
  clarify: [
    { key: 'goal', label: 'Goal — What business metric moves?', hint: 'e.g. improve homepage CTR by 5%' },
    { key: 'scale', label: 'Scale — QPS, DAU/MAU, data volume, peak vs average' },
    { key: 'latency', label: 'Latency — p50/p99 target? Real-time or batch?', hint: 'p99 < 200 ms, real-time' },
    { key: 'data', label: 'Data — What exists? Labels? History? PII? EU residency?' },
    { key: 'team', label: 'Team & Budget — Headcount, skills, spend ceiling, build vs buy' },
    { key: 'constraints', label: 'Constraints — Compliance, latency, cost, vendor limits, cold start' }
  ],
  nfrs: [
    { key: 'latency', label: 'Latency (p99 < ms)', small: 'ms', hint: 'e.g. 200' },
    { key: 'availability', label: 'Availability (99.<small>%</small>)', small: '%', hint: 'e.g. 9' },
    { key: 'freshness', label: 'Freshness', hint: 'Real-time / hourly / daily' },
    { key: 'cost', label: 'Cost ($<small>/month</small>)', small: '/month' },
    { key: 'privacy', label: 'Privacy / compliance', hint: 'GDPR / residency / PII' },
    { key: 'scalability', label: 'Scalability', hint: '__ QPS / __ users' },
    { key: 'accuracy', label: 'Accuracy', hint: 'AUC / F1 / hit-rate @ K' }
  ],
  approach: [
    { key: 'model', label: 'Model type', hint: 'Rules / classical ML vs LLM / fine-tune' },
    { key: 'serving', label: 'Serving', hint: 'Batch vs real-time / streaming' },
    { key: 'buildbuy', label: 'Build vs buy', hint: 'Custom vs managed service' },
    { key: 'data', label: 'Data', hint: 'Feature store vs raw DB / vector DB' },
    { key: 'dontbuild', label: "Don't build in v1" }
  ],
  flow: [
    { key: 'diagram', label: 'Flow diagram', map: true },
    { key: 'ingestion', label: 'Ingestion', hint: 'Kafka topic for raw transaction events (auth requests)' },
    { key: 'stream', label: 'Stream Processing', hint: 'Flink/Spark Streaming computes real-time features' },
    { key: 'featurestore', label: 'Feature Store', hint: 'Redis cluster for sub-ms lookup; Postgres for historical profiles' },
    { key: 'rulesengine', label: 'Rules Engine', hint: 'Lightweight rule checks — velocity spikes, blocked countries, high-risk MCC codes' },
    { key: 'modelserver', label: 'Model Server', hint: 'XGBoost/LightGBM model loaded in memory; served via Triton/FastAPI' },
    { key: 'scoringaggregator', label: 'Scoring Aggregator', hint: 'Weighted combination of rules score + model probability' },
    { key: 'decisionservice', label: 'Decision Service', hint: 'Apply business thresholds — auto-approve, auto-decline, manual review' },
    { key: 'feedbackloop', label: 'Feedback Loop', hint: 'Chargeback webhooks + manual review outcomes; weekly batch retraining' },
    { key: 'monitoring', label: 'Monitoring', hint: 'Drift detection on input features, FP/FN rates, p99 latency dashboard' }
  ],
  tradeoffs: null, // handled as 3 table rows
  risks: [
    { key: 'scale', label: 'At scale — What breaks at peak QPS?' },
    { key: 'cold', label: 'Cold start — New users / items / model version?' },
    { key: 'silent', label: 'Silent failure — Drift, bad embeddings — how detected?' },
    { key: 'compliance', label: 'Compliance — PII, residency, audit trail, erasure' },
    { key: 'vendor', label: 'Vendor / lock-in — Single cloud? Proprietary model? Exit cost?' }
  ],
  decision: [
    { key: 'v1', label: 'v1 — Build … using …, serve via …, store in …' },
    { key: 'risk', label: 'Biggest accepted risk' },
    { key: 'validation', label: 'First validation — Ship …, measure …, expand if …' }
  ]
};

const TRADE_KEYS = ['decision', 'chose', 'rejected', 'because'];

function emptySectionData() {
  const d = { type: 'design' };
  Object.keys(FIELDS).forEach(sec => {
    if (sec === 'tradeoffs') {
      d.tradeoffs = [{ decision: '', chose: '', rejected: '', because: '' }, { decision: '', chose: '', rejected: '', because: '' }, { decision: '', chose: '', rejected: '', because: '' }];
    } else {
      d[sec] = {};
      FIELDS[sec]?.forEach(f => { d[sec][f.key] = ''; });
    }
  });
  d.flow.diagram = FLOW_DIAGRAM_DEFAULT;
  return d;
}

function parseContent(note) {
  try {
    if (note && typeof note === 'string') {
      const parsed = JSON.parse(note);
      if (parsed && typeof parsed === 'object') return parsed;
    }
    if (note && typeof note === 'object') return note;
  } catch (_e) {}
  return {};
}

function formatWhen(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString(undefined, { date: 'short', time: 'short' });
}

export default function Notes() {
  const [searchParams] = useSearchParams();
  const { id: pathId } = useParams();
  const [notes, setNotes] = useState([]);
  const [editingId, setEditingId] = useState(searchParams.get('id') || pathId || null);
  const [form, setForm] = useState(emptySectionData());
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [statusOk, setStatusOk] = useState(false);
  const [listLoaded, setListLoaded] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const saveTimer = useRef(null);
  const toastTimer = useRef(null);
  const { upsertDesign, removeDesign } = useDesigns();

  // Effect 1: load notes from the backend (or localStorage fallback inside notesApi)
  useEffect(() => {
    notesApi.list().then(list => {
      setNotes(list || []);
      setListLoaded(true);
    });
  }, []);

  // Effect 2: open the requested note once notes have loaded.
  // Re-running on `notes` ensures we don't read a stale closed-over array.
  useEffect(() => {
    const id = searchParams.get('id') || pathId;
    if (!id) {
      newNote();
      return;
    }
    const n = notes.find(x => String(x.id) === String(id));
    if (n) {
      openNote(id);
    }
  }, [notes, searchParams, pathId]);

  const openNote = useCallback((id) => {
    const n = notes.find(x => String(x.id) === String(id));
    if (!n) return;
    setEditingId(String(n.id));
    setTitle(n.title || '');
    const d = parseContent(n.content);
    setForm(d.type === 'design' && d.clarify ? d : emptySectionData());
    setStatus(`Opened · Updated ${formatWhen(n.updated_at || n.created_at)}`);
    setStatusOk(true);
  }, [notes]);

  const newNote = useCallback(() => {
    setEditingId(null);
    setTitle('');
    setForm(emptySectionData());
    setStatus('');
    setStatusOk(false);
  }, []);

  const setField = useCallback((sec, key, value) => {
    setForm(prev => {
      const next = { ...prev, [sec]: { ...prev[sec], [key]: value == null ? '' : value } };
      return next;
    });
  }, []);

  const setTrade = useCallback((row, key, value) => {
    setForm(prev => {
      const next = { ...prev };
      next.tradeoffs = prev.tradeoffs.map((t, i) =>
        i === row ? { ...t, [key]: value == null ? '' : value } : t
      );
      return next;
    });
  }, []);

  const gather = useCallback(() => {
    const d = { type: 'design' };
    Object.keys(FIELDS).forEach(sec => {
      if (sec === 'tradeoffs') {
        d.tradeoffs = form.tradeoffs;
      } else {
        d[sec] = form[sec] || {};
      }
    });
    return d;
  }, [form]);

  const debouncedSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNote(), 500);
  }, []);

  const showToast = useCallback((msg) => {
    setStatus(msg);
    setStatusOk(true);
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const saveNote = async () => {
    const t = title.trim();
    if (!t) { setStatus('Enter a title first.'); setStatusOk(false); return; }
    const payload = { title: t, content: JSON.stringify(gather()), type: 'design' };
    try {
      let note;
      if (editingId) {
        note = await notesApi.update(editingId, payload);
      } else {
        note = await notesApi.create(payload);
      }
      setEditingId(String(note.id));
      setStatus('Saved to backend.', true);
      setStatusOk(true);
      showToast('Note saved.');
      upsertDesign(note);
      setNotes(prev => {
        const idx = prev.findIndex(x => String(x.id) === String(note.id));
        const updated = prev.filter(x => String(x.id) !== String(note.id));
        return [note, ...updated];
      });
    } catch (err) {
      setStatus('Save failed: ' + err.message, false);
      setStatusOk(false);
      console.error(err);
    }
  };

  const deleteNote = async () => {
    if (!editingId) return;
    if (!window.confirm('Delete this design note?')) return;
    try {
      await notesApi.remove(editingId);
      setStatus('Note deleted.', true);
      setStatusOk(true);
      removeDesign(editingId);
      setNotes(prev => prev.filter(x => String(x.id) !== String(editingId)));
      newNote();
    } catch (err) {
      setStatus('Delete failed: ' + err.message, false);
      setStatusOk(false);
      console.error(err);
    }
  };

  const handleInput = useCallback((fn) => (e) => { fn(e.target.value); debouncedSave(); }, [debouncedSave]);
  const handleTitle = useCallback((e) => { setTitle(e.target.value); debouncedSave(); }, []);

  return (
    <section>
      {toastVisible && (
        <div className="toast show" role="status" aria-live="polite">
          ✓ {status || 'Note saved.'}
        </div>
      )}
      {listLoaded ? (
        <>
          <header className="editor-hero">
            <div className="eyebrow">Design notes · 7-section template</div>
            <h1>Design Notes</h1>
            <p className="lede">Draft a one-page design in the template order: clarify, NFRs, approach, flow, trade-offs, risks, decision. Notes save to the backend, or to this browser when it is unreachable.</p>
          </header>

          <div className="editor">
            <div className="section-head">
              <input className="title" id="noteTitle" placeholder="Design title (e.g. Real-time fraud scoring)" value={title} onInput={handleTitle} />
              <div className="meta">
                <span id="noteWhen">{editingId ? `Updated ${formatWhen(notes.find(n => String(n.id) === editingId)?.updated_at)}` : '—'}</span>
                · <span id="noteType">design</span>
              </div>
            </div>

            {/* 1. Clarify */}
            <div className="card collapse open" id="c1">
              <div className="collapse-head"><span>1. Clarify — Ask before you design</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group grid-2">
                {FIELDS.clarify.map(f => (
                  <div key={f.key}>
                    <label className="field">{f.label}</label>
                    <textarea className="field" id={`f_clarify_${f.key}`} value={form.clarify[f.key]} onInput={handleInput(v => setField('clarify', f.key, v))} />
                    {f.hint && <div className="hint">{f.hint}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. NFRs */}
            <div className="card collapse open" id="c2">
              <div className="collapse-head"><span>2. Define NFRs — Quantify</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group grid-3">
                {FIELDS.nfrs.map(f => (
                  <div key={f.key}>
                    <label className="field">{f.label.replace('<small>', '').replace('</small>', '')}</label>
                    <input className="field small" id={`f_nfr_${f.key}`} value={form.nfrs[f.key]} onInput={handleInput(v => setField('nfrs', f.key, v))} />
                    {f.hint && <div className="hint">{f.hint}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Approach */}
            <div className="card collapse open" id="c3">
              <div className="collapse-head"><span>3. Choose Approach</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group">
                <div style={{ fontWeight: 600, marginBottom: '0.4rem', color: 'var(--muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Decisions</div>
                <div className="field-group grid-3">
                  {FIELDS.approach.slice(0, 3).map(f => (
                    <div key={f.key}>
                      <label className="field">{f.label}</label>
                      <textarea className="field" id={`f_appr_${f.key}`} value={form.approach[f.key]} onInput={handleInput(v => setField('approach', f.key, v))} />
                      <div className="hint">You chose · because</div>
                    </div>
                  ))}
                </div>
                <div className="field-group">
                  {FIELDS.approach.slice(3).map(f => (
                    <div key={f.key}>
                      <label className="field">{f.label}</label>
                      <textarea className="field" id={`f_appr_${f.key}`} value={form.approach[f.key]} onInput={handleInput(v => setField('approach', f.key, v))} />
                      <div className="hint">{f.hint}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Components & Data Flow */}
            <div className="card collapse open" id="c4">
              <div className="collapse-head"><span>4. Components & Data Flow</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group">
                <div>
                  <label className="field">Flow diagram</label>
                  <textarea className="field map" id="f_flow_diagram" value={form.flow.diagram} onInput={handleInput(v => setField('flow', 'diagram', v))} />
                  <div className="hint">Edit the boxes and arrows to match your design — one component per box.</div>
                </div>
                <div className="field-group grid-2">
                  {FIELDS.flow.slice(1).map(f => (
                    <div key={f.key}>
                      <label className="field">{f.label}</label>
                      <textarea className="field" id={`f_flow_${f.key}`} value={form.flow[f.key]} onInput={handleInput(v => setField('flow', f.key, v))} />
                      <div className="hint">{f.hint}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. Trade-offs */}
            <div className="card collapse open" id="c5">
              <div className="collapse-head"><span>5. Trade-offs — Name at least 3</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--line)' }}>
                      <th style={{ textAlign: 'left', padding: '0.5rem' }}>Decision</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem' }}>Chose</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem' }}>Rejected</th>
                      <th style={{ textAlign: 'left', padding: '0.5rem' }}>Because (cost vs benefit)</th>
                    </tr>
                  </thead>
                  <tbody id="tradeBody">
                    {form.tradeoffs.map((t, i) => (
                      <tr key={`t${i}`} className="trade-row">
                        <td><input className="field" id={`t${i}_decision`} value={t.decision} onInput={e => setTrade(i, 'decision', e.target.value)} /></td>
                        <td><input className="field" id={`t${i}_chose`} value={t.chose} onInput={e => setTrade(i, 'chose', e.target.value)} /></td>
                        <td><input className="field" id={`t${i}_rejected`} value={t.rejected} onInput={e => setTrade(i, 'rejected', e.target.value)} /></td>
                        <td><input className="field" id={`t${i}_because`} value={t.because} onInput={e => setTrade(i, 'because', e.target.value)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="golden"><b>Golden rule:</b> Every "chose" needs a "because" that names what you gave up.</div>
              </div>
            </div>

            {/* 6. Risks */}
            <div className="card collapse open" id="c6">
              <div className="collapse-head"><span>6. Risks & Failure Modes</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group">
                {FIELDS.risks.map(f => (
                  <div key={f.key}>
                    <label className="field">{f.label}</label>
                    <textarea className="field" id={`f_risk_${f.key}`} value={form.risks[f.key]} onInput={handleInput(v => setField('risks', f.key, v))} />
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Decision */}
            <div className="card collapse open" id="c7">
              <div className="collapse-head"><span>7. Decision — One paragraph</span><span className="chevron">▸</span></div>
              <div className="collapse-body field-group">
                {FIELDS.decision.map(f => (
                  <div key={f.key}>
                    <label className="field">{f.label}</label>
                    <textarea className="field" id={`f_dec_${f.key}`} value={form.decision[f.key]} onInput={handleInput(v => setField('decision', f.key, v))} />
                  </div>
                ))}
              </div>
            </div>

            <div className="editor-actions">
              <button className="btn primary" id="saveBtn" onClick={saveNote}>Save note</button>
              <button className="btn danger" id="deleteBtn" onClick={deleteNote}>Delete note</button>
              <button className="btn" id="cancelBtn" onClick={newNote}>Cancel</button>
            </div>
            <p className={`status ${statusOk ? 'ok' : ''}`} id="saveStatus" role="status" aria-live="polite">{status}</p>
          </div>
        </>
      ) : null}
    </section>
  );
}
