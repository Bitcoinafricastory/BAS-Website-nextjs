// Groups stories by the month they were published, newest month first, for
// the News archive (/news/archive and /news/archive/2026-11).
export const monthKey = (d) => {
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? null : `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}`;
};

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function postsByMonth(posts) {
  const map = new Map();
  for (const p of posts) {
    const key = p.date ? monthKey(p.date) : null;
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(p);
  }
  return [...map.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([key, list]) => ({ key, posts: list }));
}
