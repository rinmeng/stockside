import { Chess } from './lib/chess.js';

export const WHITE_GAMBITS = {
  kings: { name: "King's Gambit", lines: ['e4 e5 f4 exf4 Nf3'] },
  queens: { name: "Queen's Gambit", lines: ['d4 d5 c4 dxc4 e3'] },
  vienna: { name: 'Vienna Gambit', lines: ['e4 e5 Nc3 Nf6 f4', 'e4 e5 Nc3 Nc6 f4'] },
  evans: { name: 'Evans Gambit', lines: ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3'] },
  scotch: { name: 'Scotch Gambit', lines: ['e4 e5 Nf3 Nc6 d4 exd4 Bc4'] },
  goring: { name: 'Göring Gambit', lines: ['e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3'] },
  danish: { name: 'Danish Gambit', lines: ['e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2'] },
  cochrane: { name: 'Cochrane Gambit', lines: ['e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7'] },
  smithMorra: { name: 'Smith-Morra Gambit (vs Sicilian)', lines: ['e4 c5 d4 cxd4 c3 dxc3 Nxc3'] },
  wing: { name: 'Wing Gambit (vs Sicilian)', lines: ['e4 c5 b4 cxb4 a3'] },
  blackmarDiemer: {
    name: 'Blackmar-Diemer Gambit',
    lines: ['d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3', 'd4 Nf6 Nc3 d5 e4 dxe4 f3'],
  },
  staunton: { name: 'Staunton Gambit (vs Dutch)', lines: ['d4 f5 e4 fxe4 Nc3'] },
};

const BLACK_GAMBITS = {
  Falkbeer: 'e4 e5 f4 d5 exd5 e4',
  Latvian: 'e4 e5 Nf3 f5 Nxe5 Qf6',
  Elephant: 'e4 e5 Nf3 d5 exd5 e4',
  Schliemann: 'e4 e5 Nf3 Nc6 Bb5 f5',
  Rousseau: 'e4 e5 Nf3 Nc6 Bc4 f5',
  'Blackburne Shilling': 'e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5',
  Calabrese: 'e4 e5 Bc4 f5',
  Kiddie: 'e4 e5 Qh5 Nf6',
  Icelandic: 'e4 d5 exd5 Nf6 c4 e6',
  Portuguese: 'e4 d5 exd5 Nf6 d4 Bg4',
  Englund: 'd4 e5 dxe5 Nc6 Nf3 Qe7',
  Albin: 'd4 d5 c4 e5 dxe5 d4',
  'Schara-Hennig': 'd4 d5 c4 e6 Nc3 c5 cxd5 cxd4',
  Budapest: 'd4 Nf6 c4 e5 dxe5 Ng4',
  Fajarowicz: 'd4 Nf6 c4 e5 dxe5 Ne4',
  Benko: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6',
  Blumenfeld: 'd4 Nf6 c4 e6 Nf3 c5 d5 b5',
  Jaenisch: 'c4 b5',
  Ross: 'Nf3 e5 Nxe5 Nc6',
  From: 'f4 e5 fxe5 d6 exd6 Bxd6',
};

const keyOf = (fen) => fen.split(' ').slice(0, 2).join(' ');

// Maps each position where `side` is to move to the moves its lines play there.
function bookFor(lines, side) {
  const book = new Map();
  for (const line of lines) {
    const chess = new Chess();
    for (const san of line.split(' ')) {
      const key = keyOf(chess.fen());
      const move = chess.move(san);
      if (move.color !== side) continue;
      const uci = move.from + move.to;
      book.set(key, [...(book.get(key) ?? []), uci]);
    }
  }
  return book;
}

const whiteBooks = Object.fromEntries(
  Object.entries(WHITE_GAMBITS).map(([id, g]) => [id, bookFor(g.lines, 'w')]),
);
const blackBook = bookFor(Object.values(BLACK_GAMBITS), 'b');

// The gambit move for this position, or null once the game has left the known lines.
export function gambitMove(fen, side, whiteGambit) {
  const moves = (side === 'w' ? whiteBooks[whiteGambit] : blackBook)?.get(keyOf(fen));
  return moves ? moves[Math.floor(Math.random() * moves.length)] : null;
}

export const describeGambit = (side, whiteGambit) =>
  side === 'w' ? WHITE_GAMBITS[whiteGambit].name : 'Black gambits';
