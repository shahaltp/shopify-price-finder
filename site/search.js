// Product search shared by the web page, the command line and the tests.
const words = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").match(/[\p{L}\p{N}]+/gu) || [];

// Edit distance, stopping early once it passes `max`.
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]));
    if (Math.min(...row) > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}

function wordScore(q, w) {
  if (q === w) return 10;
  if (w.startsWith(q)) return 7;
  if (q.length >= 3 && w.includes(q)) return 4;
  // Typos are allowed in words, never in codes or numbers.
  if (q.length < 4 || /\d/.test(q + w)) return 0;
  const max = q.length >= 8 ? 2 : 1;
  return distance(q, w, max) <= max ? 3 : 0;
}

/** Every word in the query must match the name, type or SKU. Best match first. */
export function search(products, query, limit = 24) {
  const qs = words(query);
  if (!qs.length) return [];
  const phrase = qs.join(" ");
  const hits = [];
  for (const p of products) {
    const name = words(p.name);
    const rest = words([p.type, ...p.skus].join(" "));
    let score = 0;
    for (const q of qs) {
      const best = Math.max(0, ...name.map((w) => wordScore(q, w)), ...rest.map((w) => wordScore(q, w) * 0.8));
      if (!best) { score = 0; break; }
      score += best;
    }
    if (!score) continue;
    const full = name.join(" ");
    if (full === phrase) score += 50;
    else if (full.startsWith(phrase)) score += 15;
    hits.push([score, p]);
  }
  return hits.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map((h) => h[1]);
}

export function priceText(p, currency, locale) {
  const f = (n) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0 }).format(n);
  return p.min === p.max ? f(p.min) : `${f(p.min)} to ${f(p.max)}`;
}
