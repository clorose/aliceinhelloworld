// Post view counts.
// MOCK: numbers are derived from the post id until a store (e.g. Upstash Redis) is connected —
// replace getViews with a real read then, nothing else changes. Replace before deploying.

// FNV-1a + a final mix, so ids that differ only in the last letter still land far apart;
// squaring the 0–1 value makes most posts modest and a few popular, like real counts.
function mock(id: string) {
  let h = 0x811c9dc5;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12;
  const r = (h >>> 0) / 0xffffffff;
  return Math.round(30 + r * r * 4000);
}

/** All-time views of one post */
export async function getViews(id: string): Promise<number> {
  return mock(id);
}

export const viewsLabel = (n: number) => `조회 ${n.toLocaleString("ko-KR")}`;
