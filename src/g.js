export const G = { L: 1.4, time: 0, dt: 0, on: {}, stats: {}, stage: 1, q: 2 };
export function on(t, f) { (G.on[t] ||= []).push(f); }
export function emit(t, d) { G.stats[t] = (G.stats[t] || 0) + 1; for (const f of G.on[t] || []) f(d); for (const f of G.on['*'] || []) f(t, d); }
