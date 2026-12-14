/* Shared index of published system-design topics (markdown frontmatter).
 *
 * Used by the topic list page, the single-topic page, and the Hub so subject
 * counts and excerpts stay in sync with the markdown files.
 */
const modules = import.meta.glob('../content/system-design/*.md', { eager: true });

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201C', rdquo: '\u201D',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026'
};

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const hex = code[1].toLowerCase() === 'x';
      const value = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function plainText(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/* First paragraph of compiled markdown, trimmed to a card-sized snippet. */
export function excerptFromHtml(html, max = 190) {
  if (!html) return '';
  const withoutHeadings = html.replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ');
  const match = withoutHeadings.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const text = plainText(match ? match[1] : withoutHeadings);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : max).trimEnd()}\u2026`;
}

function slugFromPath(path) {
  return path.split('/').pop().replace(/\.md$/, '');
}

const allTopics = Object.entries(modules).map(([path, mod]) => {
  const front = mod.frontmatter || {};
  const slug = slugFromPath(path);
  return {
    slug,
    title: String(front.title || slug).trim(),
    area: String(front.area || 'General').trim(),
    level: LEVELS.includes(front.level) ? front.level : 'Intermediate',
    minutes: Number(front.minutes) > 0 ? Number(front.minutes) : 10,
    status: front.status,
    excerpt: excerptFromHtml(mod.default || ''),
    html: mod.default || ''
  };
});

export const topicList = allTopics
  .filter(topic => topic.status === 'published')
  .sort((a, b) => a.title.localeCompare(b.title))
  .map(({ html, status, ...topic }) => topic);

export const topicAreas = (() => {
  const grouped = new Map();
  for (const topic of topicList) {
    if (!grouped.has(topic.area)) grouped.set(topic.area, []);
    grouped.get(topic.area).push(topic);
  }
  return [...grouped.entries()].sort(([a], [b]) => a.localeCompare(b));
})();

export const TOPIC_LEVELS = LEVELS;

/* One-line descriptions shown under each subject heading on the topic list. */
export const AREA_DESCRIPTIONS = {
  'Distributed patterns': 'How systems coordinate across nodes: consensus, replication, gossip, CRDTs, and event sourcing.',
  'Scaling data': 'Load balancing, caching, sharding, replication, SQL vs NoSQL, and query planning.',
  'Edge & reliability': 'API gateways, rate limiting, circuit breakers, region failover, idempotency, service discovery.',
  'Networking & APIs': 'Pagination, HTTP caching, webhooks, GeoDNS vs anycast.',
  'Testing & reliability': 'Test pyramid, load testing, chaos engineering, contract testing.',
  'DevOps & cloud': 'Deployment strategies, CI/CD, Docker, Kubernetes, autoscaling, SLOs, IaC.',
  'Observability': 'Metrics, logs, traces, distributed tracing, trace sampling.',
  'Database internals': 'B-tree vs LSM, write-ahead log, MVCC, row vs column store.',
  'Security & auth': 'OAuth/OIDC, JWT vs sessions, TLS, password hashing, secrets rotation, DDoS & WAF.',
  'Payments': 'Payment gateways, digital wallets, UPI, reconciliation, saga, fraud detection.',
  'Design interviews': 'URL shortener, job scheduler, notifications, WhatsApp, Instagram, YouTube, Netflix.'
};

export function getTopic(slug) {
  const topic = allTopics.find(entry => entry.slug === slug && entry.status === 'published');
  return topic || null;
}

export function areaId(area) {
  return `area-${String(area).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
}

/* Give h2/h3 headings stable ids and return a matching table of contents. */
export function addHeadingIds(html) {
  const headings = [];
  const withIds = html.replace(
    /<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi,
    (match, level, attrs = '', inner) => {
      const label = plainText(inner);
      const id = `s${headings.length + 1}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'}`;
      const cleanAttrs = attrs.replace(/\sid="[^"]*"/i, '');
      headings.push({ id, label, level: Number(level) });
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    }
  );
  return { html: withIds, headings };
}
