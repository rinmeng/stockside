import { Chess, validateFen } from './lib/chess.js';
import { placementToFen } from './fenshot/fenshot.js';
import { searchFor, pickWeakMove, errorFor } from './strength.js';

export function centre(sq, side) {
  const x = sq.charCodeAt(0) - 97, y = 8 - Number(sq[1]);
  return side === 'w' ? [x + 0.5, y + 0.5] : [7.5 - x, 7.5 - y];
}

export function arrowPath(from, to, side) {
  const [x1, y1] = centre(from, side), [x2, y2] = centre(to, side);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const bx = x2 - ux * 0.4, by = y2 - uy * 0.4;
  const p = (x, y) => `${x.toFixed(3)} ${y.toFixed(3)}`;
  const w = 0.08, h = 0.22;
  return `M${p(x1 - uy * w, y1 + ux * w)}L${p(bx - uy * w, by + ux * w)}L${p(bx - uy * h, by + ux * h)}`
    + `L${p(x2, y2)}L${p(bx + uy * h, by - ux * h)}L${p(bx + uy * w, by - ux * w)}L${p(x1 + uy * w, y1 - ux * w)}Z`;
}

export function followGame(fen, placement) {
  const matches = (f) => f.split(' ')[0] === placement;
  if (matches(fen)) return fen;
  const replies = new Chess(fen).moves({ verbose: true }).map((m) => m.after);
  const one = replies.find(matches);
  if (one) return one;
  for (const reply of replies) {
    const two = new Chess(reply).moves({ verbose: true }).find((m) => matches(m.after));
    if (two) return two.after;
  }
  return null;
}

export function sanFor(fen, uci) {
  const m = new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return m.san;
}

export function positionProblem(fen) {
  const placement = fen.split(' ')[0];
  const count = (pattern) => (placement.match(pattern) ?? []).length;
  const check = validateFen(fen);
  if (!check.ok || count(/[A-Z]/g) > 16 || count(/[a-z]/g) > 16 || count(/P/g) > 8 || count(/p/g) > 8) {
    return 'This is not a legal position. Scan again with the whole board visible.';
  }
  const other = fen.split(' ')[1] === 'w' ? 'b' : 'w';
  if (new Chess(placementToFen(placement, other)).isCheck()) {
    return `${other === 'w' ? 'White' : 'Black'} is in check, so it must be their move.`;
  }
  if (new Chess(fen).isGameOver()) return 'The game is already over in this position.';
  return '';
}

export function turnOf(found) {
  if (found.turn) return found.turn;
  const other = found.side === 'w' ? 'b' : 'w';
  const fen = placementToFen(found.placement, other);
  return validateFen(fen).ok && new Chess(fen).isCheck() ? other : found.side;
}

export async function moveAtElo(engine, position, target, isStale = () => false, quick = false) {
  const plan = searchFor(target);
  const go = quick && !plan.weak && target <= 2800 ? 'go movetime 120' : plan.go;
  const result = await engine.search(position, go, plan.options, isStale);
  if (!result) return null;
  return plan.weak ? pickWeakMove(result.lines, errorFor(target)) : result.best;
}
