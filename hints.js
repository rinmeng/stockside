import { Chess } from './lib/chess.js';
import { placementToFen } from './fenshot/fenshot.js';
import { Engine } from './engine.js';
import { background, scanPage, checkBoard } from './scan.js';
import { centre, arrowPath, sanFor, positionProblem, turnOf, moveAtElo, followGame } from './position.js';

const say = (text) => localStorage.setItem('hintMessage', text);
const readSettings = () => ({ elo: 1500, hintTurn: 'auto', hintBy: 'elo', ...JSON.parse(localStorage.getItem('settings')) });

const onEngineError = (message) => say(`Stockfish stopped working: ${message}. Switch hint mode off and on.`);
const limited = new Engine(onEngineError);
const full = new Engine(onEngineError);
limited.start();
full.start();

const DEEPEN_GO = 'go movetime 20000';

let settings = readSettings();
let hint = { key: '', uci: '', depth: 0 };
let refresh = false;
let wake = () => {};
let deepening = 0;
let lastFen = null;
let seen = null;

addEventListener('storage', (e) => {
  if (e.key !== 'settings') return;
  const old = settings;
  settings = readSettings();
  if (['elo', 'hintTurn', 'hintBy'].every((k) => old[k] === settings[k])) return;
  if (old.hintTurn !== settings.hintTurn) lastFen = null;
  refresh = true;
  wake();
});

function currentFen(found) {
  const chosen = settings.hintTurn;
  const followed = lastFen && followGame(lastFen, found.placement);
  if (chosen !== 'auto') return followed ?? placementToFen(found.placement, chosen);
  if (followed && (!found.turn || found.turn === followed.split(' ')[1])) return followed;
  return placementToFen(found.placement, turnOf(found));
}

function underArrow(from, to, side) {
  const [x1, y1] = centre(from, side), [x2, y2] = centre(to, side);
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  return (x, y) => {
    const along = (x - x1) * ux + (y - y1) * uy;
    const across = Math.abs((y - y1) * ux - (x - x1) * uy);
    return along > -0.15 && along < len + 0.15 && across < (along > len - 0.55 ? 0.37 : 0.23);
  };
}

async function suggest(recent) {
  if (deepening) full.stop();
  const previousTab = seen?.tabId;
  seen = null;
  const found = await scanPage(recent);
  if (previousTab !== undefined && previousTab !== found.tabId) background('clear', previousTab);
  seen = { ...found, covered: () => false, drawn: false };

  if (lastFen && !followGame(lastFen, found.placement)) {
    if (found.dom) {
      await new Promise((r) => setTimeout(r, 80));
      const again = await background('readBoards', found.tabId);
      if (again?.sig !== found.sig) { seen = null; return; }
    } else if ((await checkBoard(seen)).changed) {
      seen = null;
      return;
    }
  }
  const fen = currentFen(found);
  const problem = positionProblem(fen);
  if (problem) throw new Error(problem);
  lastFen = fen;
  const turn = fen.split(' ')[1], name = turn === 'w' ? 'White' : 'Black';
  if (settings.hintTurn !== 'auto' && settings.hintTurn !== turn) {
    say(`Waiting for ${name} to move.`);
    return;
  }

  const byElo = settings.hintBy === 'elo';
  const key = `${fen} ${byElo ? settings.elo : 'best'}`;
  if (hint.key !== key) {
    hint = { key, uci: '', depth: 0 };
    if (byElo) hint.uci = await moveAtElo(limited, `fen ${fen}`, settings.elo, undefined, true);
  }
  if (hint.uci) await drawHint(seen, fen, hint.uci, byElo);
  if (!byElo) deepen(seen, fen);
}

async function deepen(target, fen) {
  const mine = hint;
  const valid = () => seen === target && hint === mine;
  let drawing = Promise.resolve();
  let drawn = '';
  const show = (uci) => {
    if (!valid()) return;
    mine.uci = uci;
    if (uci === drawn) { say(hintText(fen, uci, false, target, mine.depth)); return; }
    drawn = uci;
    drawing = drawing.then(() => valid() && mine.uci === uci && drawHint(target, fen, uci, false, mine.depth));
  };
  deepening++;
  const result = await full.search(`fen ${fen}`, DEEPEN_GO, { Hash: 64 }, () => !valid(), (info) => {
    if (info.rank !== 1 || info.depth < mine.depth) return;
    mine.depth = info.depth;
    show(info.move);
  });
  deepening--;
  if (result?.best && result.best !== '(none)') show(result.best);
}

function hintText(fen, uci, byElo, found, depth) {
  const name = fen.split(' ')[1] === 'w' ? 'White' : 'Black';
  const text = [`${name} to move. ${byElo ? `Stockfish at ${settings.elo} plays` : 'Best is'} ${sanFor(fen, uci)}`
    + `${depth ? ` (depth ${depth})` : ''}.`];
  if (!found.drawn) text.push('This page does not allow drawing.');
  if (!found.reliable) text.push('Some squares were hard to read, so this may be wrong.');
  return text.join(' ');
}

async function drawHint(found, fen, uci, byElo, depth = 0) {
  const from = uci.slice(0, 2), to = uci.slice(2, 4);
  const drawn = await background('draw', found.tabId, found.box, arrowPath(from, to, found.side));
  if (seen !== found) { background('clear', found.tabId); return; }
  found.covered = drawn ? underArrow(from, to, found.side) : () => false;
  found.drawn = drawn;
  say(hintText(fen, uci, byElo, found, depth));
}

async function nextChange() {
  while (seen && !refresh) {
    const woken = new Promise((r) => { wake = r; });
    if (seen.reports) {
      const moved = await Promise.race([background('boardMoved', seen.tabId, seen.count, seen.sig), woken]);
      if (moved && typeof moved === 'object') return { read: moved, tabId: seen.tabId };
      if (moved !== false) return undefined;
      if (seen.dom) {
        if (await background('activeTab') !== seen.tabId) return undefined;
        if (seen.drawn && !await background('isDrawn', seen.tabId)) return undefined;
        continue;
      }
    }
    const { changed, image } = await checkBoard(seen);
    if (changed) return image ? { image } : undefined;
  }
  return undefined;
}

say('Reading the board.');
let recent;
for (;;) {
  refresh = false;
  try {
    await suggest(recent);
  } catch (e) {
    say(e.message);
    if (!seen) await new Promise((r) => setTimeout(r, 1500));
  }
  recent = await nextChange();
}
