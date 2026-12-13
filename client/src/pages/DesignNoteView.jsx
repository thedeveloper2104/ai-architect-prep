/* AI Architect Prep — dynamic view for any saved design note (/designs/:id)
 *
 * Fetches a saved note via notesApi.get(id) (with DesignsContext / localStorage
 * fallback when the backend is unreachable), parses note.content using the
 * 7-section design JSON schema, and renders it inside the same /fraud-detection
 * card hierarchy via DesignDetailView.
 *
 * Handles type === 'generic' or plain-text notes gracefully in the same card shell.
 */
import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { notesApi } from '../api';
import { useDesigns } from '../context/DesignsContext';
import DesignDetailView from '../components/DesignDetailView';

const FLOW_LEGACY_KEYS = { featurestore: 'feature', modelserver: 'model', feedbackloop: 'feedback' };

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

function looksLikeDesign(d) {
  return d && typeof d === 'object' && d.type === 'design' && Boolean(d.clarify || d.nfrs || d.approach || d.flow || d.tradeoffs || d.risks || d.decision);
}

function sectionKV(data, keys) {
  const rows = [];
  keys.forEach(([key, label]) => {
    const val = data[key];
    if (val != null && String(val).trim() !== '') {
      rows.push([label, String(val)]);
    }
  });
  return { header: ['Field', 'Answer'], rows };
}

function sectionFlow(d) {
  const f = d.flow || {};
  const components = [];
  const order = [
    ['ingestion', 'Ingestion'],
    ['stream', 'Stream Processing'],
    ['featurestore', 'Feature Store'],
    ['rulesengine', 'Rules Engine'],
    ['modelserver', 'Model Server'],
    ['scoringaggregator', 'Scoring Aggregator'],
    ['decisionservice', 'Decision Service'],
    ['feedbackloop', 'Feedback Loop'],
    ['monitoring', 'Monitoring'],
  ];
  order.forEach(([key, label]) => {
    const legacy = FLOW_LEGACY_KEYS[key];
    const val = f[key] != null ? f[key] : (legacy ? f[legacy] : '');
    if (val != null && String(val).trim() !== '') {
      components.push(`${label}: ${val}`);
    }
  });
  return {
    diagram: f.diagram || '',
    components,
  };
}

function sectionTradeoffs(d) {
  const tos = (d.tradeoffs && Array.isArray(d.tradeoffs)) ? d.tradeoffs : [];
  const rows = tos.map(t => [
    t.decision || '',
    t.chose || '',
    t.rejected || '',
    t.because || '',
  ]);
  return {
    header: ['Decision', 'Chose', 'Rejected', 'Because (cost vs benefit)'],
    rows,
    golden: tos.length > 0 ? 'Golden rule check: Every "chose" names what was given up.' : '',
    choseCol: 1,
  };
}

function sectionRisks(d) {
  const r = d.risks || {};
  const items = [];
  const order = [
    ['scale', 'At scale'],
    ['cold', 'Cold start'],
    ['silent', 'Silent failure'],
    ['compliance', 'Compliance'],
    ['vendor', 'Vendor / lock-in'],
  ];
  order.forEach(([key, label]) => {
    if (r[key] != null && String(r[key]).trim() !== '') {
      items.push(`${label}: ${r[key]}`);
    }
  });
  return { items };
}

function sectionDecision(d) {
  const dec = d.decision || {};
  return {
    v1: dec.v1 || '',
    risk: dec.risk || '',
    validation: dec.validation || '',
  };
}

export default function DesignNoteView() {
  const { id } = useParams();
  const { designs } = useDesigns();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadNote = useCallback(async () => {
    if (!id) {
      setError('No note id provided.');
      setLoading(false);
      return;
    }
    // Try backend first
    try {
      const n = await notesApi.get(id);
      if (n) {
        setNote(n);
        setLoading(false);
        return;
      }
    } catch (_err) {
      // fall through to local fallback
    }
    // Fallback: DesignsContext / localStorage
    const local = designs.find(n => String(n.id) === String(id));
    if (local) {
      setNote(local);
    } else {
      setError('Note not found.');
    }
    setLoading(false);
  }, [id, designs]);

  useEffect(() => {
    loadNote();
  }, [loadNote]);

  if (loading) {
    return (
      <section>
        <div className="eyebrow">Loading design…</div>
        <h1 id="overview">Design</h1>
        <p className="lede">Fetching the saved note.</p>
      </section>
    );
  }

  if (error || !note) {
    return (
      <section>
        <div className="eyebrow">Not found</div>
        <h1 id="overview">Design not found</h1>
        <p className="lede">{error || 'The requested note does not exist.'}</p>
        <div className="edit-bar" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link to="/designs" className="btn">Back to saved designs</Link>
        </div>
      </section>
    );
  }

  const d = parseContent(note.content);
  const isDesign = looksLikeDesign(d);

  let sections;
  let subtitle;
  let chips;

  if (isDesign) {
    const clarify = d.clarify || {};
    const nfrs = d.nfrs || {};
    const approach = d.approach || {};

    sections = {
      clarify: sectionKV(clarify, [
        ['goal', 'Goal'],
        ['scale', 'Scale'],
        ['latency', 'Latency'],
        ['data', 'Data'],
        ['team', 'Team & Budget'],
        ['constraints', 'Constraints'],
      ]),
      nfrs: sectionKV(nfrs, [
        ['latency', 'Latency (p99)'],
        ['availability', 'Availability'],
        ['freshness', 'Freshness'],
        ['cost', 'Cost'],
        ['privacy', 'Privacy / compliance'],
        ['scalability', 'Scalability'],
        ['accuracy', 'Accuracy'],
      ]),
      approach: sectionKV(approach, [
        ['model', 'Model type'],
        ['serving', 'Serving'],
        ['buildbuy', 'Build vs buy'],
        ['data', 'Data'],
        ['dontbuild', "Don't build in v1"],
      ]),
      flow: sectionFlow(d),
      tradeoffs: sectionTradeoffs(d),
      risks: sectionRisks(d),
      decision: sectionDecision(d),
    };

    subtitle = (
      <>
        Saved design note &nbsp;·&nbsp; Type: <b>{note.type || 'design'}</b> &nbsp;·&nbsp; Updated {formatWhen(note.updated_at || note.created_at)}
      </>
    );
    chips = [
      <span key="c1" className="chip"><b>ID:</b> {note.id}</span>,
      <span key="c2" className="chip"><b>Created:</b> {formatWhen(note.created_at)}</span>,
      <span key="c3" className="chip"><b>Updated:</b> {formatWhen(note.updated_at)}</span>,
    ];
  } else {
    // Generic / plain-text note: render content as-is in a single card
    sections = null;
    subtitle = (
      <>
        Generic note &nbsp;·&nbsp; Type: <b>{note.type || 'generic'}</b> &nbsp;·&nbsp; Updated {formatWhen(note.updated_at || note.created_at)}
      </>
    );
    chips = [
      <span key="c1" className="chip"><b>ID:</b> {note.id}</span>,
      <span key="c2" className="chip"><b>Created:</b> {formatWhen(note.created_at)}</span>,
      <span key="c3" className="chip"><b>Updated:</b> {formatWhen(note.updated_at)}</span>,
    ];
  }

  const editUrl = `notes.html?id=${encodeURIComponent(note.id)}`;
  const nextText = (
    <>
      <b>Next:</b> Create another design in <a href="notes.html">Notes</a>, or return to <a href="/designs">saved designs</a>.
    </>
  );

  const genericContent = isDesign ? null : (
    note.content && (
      <div className="card" id="generic-content">
        <h2 style={{ fontSize: '1.15rem' }}>Content</h2>
        <pre>{note.content}</pre>
      </div>
    )
  );

  return (
    <DesignDetailView
      eyebrow="Saved design note"
      title={note.title || 'Untitled design'}
      subtitle={subtitle}
      chips={chips}
      sections={sections}
      phrases={[]}
      nextText={nextText}
      editUrl={editUrl}
    >
      {genericContent}
    </DesignDetailView>
  );
}
