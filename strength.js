export const STOCKFISH_MIN = 1320;
export const MIN_ELO = 800;
export const MAX_ELO = 3190;

const WEAK_DEPTH = 4;
const WEAK_LINES = 24;

const ERROR_TABLE = [[800, 400], [943, 300], [1180, 200], [1320, 155]];

export function errorFor(elo) {
  const t = ERROR_TABLE;
  if (elo <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (elo <= t[i][0]) {
      const [e0, s0] = t[i - 1], [e1, s1] = t[i];
      return s0 + ((elo - e0) / (e1 - e0)) * (s1 - s0);
    }
  }
  return t[t.length - 1][1];
}

export function searchFor(elo) {
  if (elo < STOCKFISH_MIN) {
    return {
      options: { UCI_LimitStrength: false, MultiPV: WEAK_LINES },
      go: `go depth ${WEAK_DEPTH}`,
      weak: true,
    };
  }
  const movetime = Math.round(300 + ((elo - STOCKFISH_MIN) / (MAX_ELO - STOCKFISH_MIN)) * 1700);
  return {
    options: { MultiPV: 1, UCI_LimitStrength: true, UCI_Elo: elo },
    go: `go movetime ${movetime}`,
    weak: false,
  };
}

export function searchWith(elo, mode, value) {
  const plan = searchFor(elo);
  if (mode === 'default' || !(value > 0)) return plan;
  return { ...plan, go: `go ${mode} ${Math.round(value)}` };
}

const UNITS = { movetime: (v) => `${v} ms`, depth: (v) => `depth ${v}`, nodes: (v) => `${v} nodes` };
export const describeSearch = (elo, mode, value) =>
  `${elo} · ${mode === 'default' || !(value > 0) ? 'default search' : UNITS[mode](Math.round(value))}`;

function gaussian() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

export function pickWeakMove(lines, spread) {
  let best = null, bestScore = -Infinity;
  for (const { move, cp } of lines) {
    const score = Math.max(-1500, Math.min(1500, cp)) + gaussian() * spread;
    if (score > bestScore) { bestScore = score; best = move; }
  }
  return best;
}

export function parseInfo(line) {
  const m = /\bdepth (\d+)\b.*? multipv (\d+) score (cp|mate) (-?\d+)( lowerbound| upperbound)?.*? pv (.+)$/.exec(line);
  if (!m || m[5]) return null;
  const n = Number(m[4]);
  const pv = m[6].trim().split(/\s+/);
  const mate = m[3] === 'mate' ? n : null;
  return {
    depth: Number(m[1]), rank: Number(m[2]), mate, pv, move: pv[0],
    cp: mate === null ? n : (n > 0 ? 10000 - n : -10000 - n),
  };
}
