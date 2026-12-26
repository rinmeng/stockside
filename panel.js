import { Chess } from './lib/chess.js';
import { flipPlacement, placementToFen } from './fenshot/fenshot.js';
import { background, scanPage } from './scan.js';
import { arrowPath, positionProblem, turnOf, moveAtElo } from './position.js';
import { Engine } from './engine.js';
import { WHITE_GAMBITS } from './gambits.js';
import { MIN_ELO, MAX_ELO, STOCKFISH_MIN } from './strength.js';

const $ = (id) => document.getElementById(id);
const START = new Chess().fen();
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const ANALYSIS_GO = 'go movetime 500';

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const settings = {
  elo: 1500, side: 'w', hintTurn: 'auto', hintBy: 'elo', autoMode: 'default', autoValue: 100, autoNext: true,
  autoMinMs: 250, autoMaxMs: 5000, autoGambit: 'kings',
  autoSpeedUp: 'off', autoSpeedUpMoves: 40,
  ...load('settings', {}),
};
const record = load('record', {});

let game = new Chess();
let startFen = START;
let plies = [];
let evals = {};
let user = 'w';
let elo = settings.elo;
let resigned = false;
let assisted = false;
let counted = false;
let started = false;

let view = null;
let selected = null;
let arrows = [];
let hintLevel = 0;
let thinking = false;
let turnToken = 0;
let engineError = '';
let scanMessage = '';
let scanned = null;

const showError = (message) => { engineError = message; render(); };
const opponent = new Engine(showError);
const analyst = new Engine(showError);

const fenAt = (n) => (n === 0 ? startFen : plies[n - 1].fen);
const shown = () => view ?? plies.length;
const isOver = () => resigned || game.isGameOver();
const usersTurn = () => started && !isOver() && game.turn() === user;

function save() {
  store('game', { startFen, moves: plies.map((p) => p.san), evals, user, elo, resigned, assisted, counted });
}

function pushMove(move) {
  const m = game.move(move);
  plies.push({ san: m.san, from: m.from, to: m.to, color: m.color, fen: game.fen() });
}

const winChance = (cp) => 100 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, cp))));

async function analyse(fen) {
  if (evals[fen]) return evals[fen];
  const position = new Chess(fen);
  if (position.isCheckmate()) {
    evals[fen] = { cp: position.turn() === 'w' ? -10000 : 10000 };
  } else if (position.isDraw()) {
    evals[fen] = { cp: 0 };
  } else {
    const stillInGame = () => fen === startFen || plies.some((p) => p.fen === fen);
    const result = await analyst.search(`fen ${fen}`, ANALYSIS_GO, {}, () => evals[fen] || !stillInGame());
    if (result?.lines[0]) {
      const sign = position.turn() === 'w' ? 1 : -1;
      evals[fen] = { cp: sign * result.lines[0].cp, best: result.best };
      if (stillInGame()) save();
    }
  }
  render();
  return evals[fen];
}

function analyseAll() {
  for (let n = 0; n <= plies.length; n++) if (!evals[fenAt(n)]) analyse(fenAt(n));
}

const offset = () => (startFen.split(' ')[1] === 'b' ? 1 : 0);
const moveNumber = (i) => `${Math.floor((i + offset()) / 2) + 1}${plies[i].color === 'w' ? '.' : '...'} ${plies[i].san}`;

function newGame(fen, side) {
  scanMessage = '';
  turnToken++;
  opponent.stop();
  startFen = fen;
  game = new Chess(fen);
  plies = [];
  evals = {};
  user = side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side;
  elo = settings.elo;
  resigned = assisted = counted = false;
  started = true;
  resetView();
  next();
}

function resetView() {
  view = null;
  selected = null;
  arrows = [];
  hintLevel = 0;
  $('promo').hidden = true;
}

function next() {
  countResult();
  save();
  analyseAll();
  if (started && !isOver() && game.turn() !== user) engineMove();
  else thinking = false;
  render();
}

async function engineMove() {
  const token = ++turnToken;
  thinking = true;
  const moves = game.history({ verbose: true }).map((m) => m.lan).join(' ');
  const position = `fen ${startFen}${moves ? ` moves ${moves}` : ''}`;
  const [uci] = await Promise.all([
    moveAtElo(opponent, position, elo, () => token !== turnToken),
    new Promise((r) => setTimeout(r, 400)),
  ]);
  if (token !== turnToken || !uci) return;
  pushMove({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  next();
}

function userMove(from, to, promotion) {
  scanMessage = '';
  resetView();
  pushMove({ from, to, promotion });
  next();
}

function takeBack() {
  const last = plies.findLastIndex((p) => p.color === user);
  if (last < 0) return;
  turnToken++;
  opponent.stop();
  while (plies.length > last) { game.undo(); plies.pop(); }
  resigned = false;
  assisted = true;
  resetView();
  next();
}

function countResult() {
  if (!started || counted || !isOver()) return;
  counted = true;
  if (assisted || startFen !== START) return;
  const row = (record[elo] ??= [0, 0, 0]);
  row[resigned ? 2 : game.isCheckmate() ? (game.turn() === user ? 2 : 0) : 1]++;
  store('record', record);
}

async function hint() {
  if (!usersTurn() || view !== null) return;
  const fen = game.fen();
  const result = await analyse(fen);
  if (!result?.best || game.fen() !== fen || view !== null) return;
  assisted = true;
  hintLevel++;
  const from = result.best.slice(0, 2), to = result.best.slice(2, 4);
  if (hintLevel === 1) selected = from;
  else arrows = [{ from, to, color: '#1f4596' }];
  save();
  render();
}

function goTo(n) {
  selected = null;
  arrows = [];
  hintLevel = 0;
  $('promo').hidden = true;
  view = n >= plies.length ? null : Math.max(0, n);
  render();
}

function resultText() {
  if (resigned) return 'You resigned.';
  if (game.isCheckmate()) return game.turn() === user ? 'Checkmate. Stockfish wins.' : 'Checkmate. You win.';
  if (game.isStalemate()) return 'Draw by stalemate.';
  if (game.isThreefoldRepetition()) return 'Draw by repetition.';
  if (game.isInsufficientMaterial()) return 'Draw. Neither side can checkmate.';
  return 'Draw by the fifty-move rule.';
}

const board = $('board');
const squares = {};
let boardSide = null;

function buildBoard() {
  if (boardSide === user) return;
  boardSide = user;
  board.replaceChildren();
  const files = user === 'w' ? 'abcdefgh' : 'hgfedcba';
  const ranks = user === 'w' ? '87654321' : '12345678';
  for (const r of ranks) for (const f of files) {
    const el = document.createElement('button');
    el.className = 'sq';
    if (('abcdefgh'.indexOf(f) + Number(r)) % 2 === 1) el.classList.add('dark');
    el.dataset.sq = f + r;
    el.append(document.createElement('img'));
    if (r === ranks[7]) el.append(coordinate('file', f));
    if (f === files[0]) el.append(coordinate('rank', r));
    squares[f + r] = el;
    board.append(el);
  }
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'arrows';
  svg.setAttribute('viewBox', '0 0 8 8');
  board.append(svg);
}

function coordinate(cls, text) {
  const el = document.createElement('i');
  el.className = cls;
  el.textContent = text;
  return el;
}

function drawArrows() {
  const svg = $('arrows');
  svg.replaceChildren();
  for (const { from, to, color } of arrows) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', arrowPath(from, to, user));
    path.setAttribute('fill', color);
    path.setAttribute('opacity', '0.85');
    svg.append(path);
  }
}

function renderBoard() {
  buildBoard();
  const n = shown();
  const position = view === null ? game : new Chess(fenAt(n));
  const last = plies[n - 1];
  const targets = selected && view === null && usersTurn()
    ? new Set(game.moves({ square: selected, verbose: true }).map((m) => m.to)) : new Set();
  const inCheck = position.isCheck() ? position.turn() : null;
  for (const [sq, el] of Object.entries(squares)) {
    const piece = position.get(sq);
    const img = el.firstChild;
    const src = piece ? `pieces/${piece.color}${piece.type.toUpperCase()}.svg` : '';
    if ((img.getAttribute('src') ?? '') !== src) {
      if (src) img.setAttribute('src', src); else img.removeAttribute('src');
    }
    img.hidden = !piece;
    img.alt = '';
    el.setAttribute('aria-label', piece ? `${sq}, ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : sq);
    el.classList.toggle('last', !!last && (sq === last.from || sq === last.to));
    el.classList.toggle('selected', sq === selected);
    el.classList.toggle('target', targets.has(sq));
    el.classList.toggle('occupied', !!piece);
    el.classList.toggle('check', piece?.type === 'k' && piece.color === inCheck);
  }
  drawArrows();
}

function renderEval() {
  const e = evals[fenAt(shown())];
  $('eval').classList.toggle('flipped', user === 'b');
  if (e) $('eval-fill').style.height = `${winChance(e.cp)}%`;
  else if (!plies.length) $('eval-fill').style.height = '50%';
  if (!e) { $('score').textContent = ''; return; }
  const cp = user === 'w' ? e.cp : -e.cp;
  const sign = cp > 0 ? '+' : cp < 0 ? '-' : '';
  const matePlies = 10000 - Math.abs(cp);
  $('score').textContent = matePlies === 0 ? '' : matePlies < 500 ? `${sign}M${matePlies}` : `${sign}${(Math.abs(cp) / 100).toFixed(1)}`;
}

function action(text, onClick) {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = onClick;
  $('feedback-actions').append(b);
}

function renderFeedback() {
  const message = $('message');
  message.className = '';
  $('feedback-actions').replaceChildren();
  if (engineError) {
    message.textContent = `Stockfish stopped working: ${engineError}. Close and reopen the panel.`;
    message.className = 'bad';
    return;
  }
  if (scanMessage) { message.textContent = scanMessage; return; }
  if (!started) { message.textContent = 'Start a new game, or scan a board from the page you have open.'; return; }

  if (view !== null) {
    message.textContent = view === 0 ? 'Starting position.' : `${moveNumber(view - 1)}.`;
    action(isOver() ? 'Final position' : 'Back to game', () => goTo(plies.length));
  } else if (isOver()) {
    message.textContent = resultText();
    if (startFen !== START) action('Replay position', replayPosition);
  } else if (hintLevel && usersTurn()) {
    message.textContent = hintLevel === 1 ? 'Look at this piece. Press Hint again to see the move.' : "Stockfish's best move.";
  } else {
    message.textContent = thinking ? 'Stockfish is thinking.' : 'Your move.';
  }
}

function renderSheet() {
  const body = $('sheet').tBodies[0];
  body.replaceChildren();
  for (let i = -offset(); i < plies.length; i += 2) {
    const row = body.insertRow();
    row.insertCell().textContent = (i + offset()) / 2 + 1;
    for (const k of [i, i + 1]) {
      const cell = row.insertCell();
      if (!plies[k]) continue;
      const b = document.createElement('button');
      b.textContent = plies[k].san;
      if (shown() === k + 1) b.setAttribute('aria-current', 'true');
      b.onclick = () => goTo(k + 1);
      cell.append(b);
    }
  }
  const wrap = $('sheet-wrap');
  if (view === null) wrap.scrollTop = wrap.scrollHeight;
  else body.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });
}

function render() {
  renderBoard();
  renderEval();
  renderFeedback();
  renderSheet();
  $('elo-now').textContent = elo;
  $('undo').disabled = !plies.some((p) => p.color === user) || isOver();
  $('hint').disabled = !usersTurn() || view !== null;
  $('resign').disabled = !started || isOver() || !plies.length;
  $('pgn').disabled = !plies.length;
  const r = record[elo];
  $('record').textContent = r ? `Without hints at ${elo}: ${r[0]} won, ${r[1]} drawn, ${r[2]} lost` : '';
}

function tryMove(from, to) {
  const options = game.moves({ square: from, verbose: true }).filter((m) => m.to === to);
  if (!options.length) return false;
  if (options[0].promotion) askPromotion(from, to);
  else userMove(from, to);
  return true;
}

function askPromotion(from, to) {
  const promo = $('promo');
  promo.replaceChildren(...['q', 'r', 'b', 'n'].map((type) => {
    const b = document.createElement('button');
    const img = document.createElement('img');
    img.src = `pieces/${user}${type.toUpperCase()}.svg`;
    img.alt = NAMES[type];
    b.append(img);
    b.onclick = () => userMove(from, to, type);
    return b;
  }));
  promo.hidden = false;
  promo.firstChild.focus();
}

$('promo').onclick = (e) => { if (e.target === $('promo')) $('promo').hidden = true; };

function choose(sq) {
  if (view !== null || !usersTurn()) return;
  if (selected && selected !== sq && tryMove(selected, sq)) return;
  selected = game.get(sq)?.color === user ? sq : null;
  render();
}

board.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.sq');
  if (!el || e.button !== 0) return;
  const from = el.dataset.sq;
  const wasSelected = selected === from;
  choose(from);
  if (selected !== from) return;

  const ghost = el.firstChild.cloneNode();
  ghost.className = 'ghost';
  ghost.style.width = ghost.style.height = `${el.offsetWidth}px`;
  let dragging = false;
  const move = (ev) => {
    if (!dragging && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return;
    if (!dragging) { dragging = true; document.body.append(ghost); el.classList.add('lifted'); }
    ghost.style.left = `${ev.clientX}px`;
    ghost.style.top = `${ev.clientY}px`;
  };
  const finish = (ev) => {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', finish);
    document.removeEventListener('pointercancel', finish);
    ghost.remove();
    el.classList.remove('lifted');
    if (dragging && ev.type === 'pointerup') {
      const to = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sq')?.dataset.sq;
      if (to && to !== from && selected === from && usersTurn() && view === null) tryMove(from, to);
    } else if (wasSelected) {
      selected = null;
      render();
    }
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', finish);
  document.addEventListener('pointercancel', finish);
});

board.addEventListener('click', (e) => {
  const el = e.target.closest('.sq');
  if (el && e.detail === 0) choose(el.dataset.sq);
});

document.addEventListener('keydown', (e) => {
  if ($('game').hidden || $('setup').open || e.target.matches('input')) return;
  if (e.key === 'ArrowLeft') goTo(shown() - 1);
  else if (e.key === 'ArrowRight') goTo(shown() + 1);
  else if (e.key === 'Escape') $('promo').hidden = true;
  else return;
  e.preventDefault();
});

$('undo').onclick = takeBack;
$('hint').onclick = hint;
$('resign').onclick = () => {
  turnToken++;
  opponent.stop();
  resigned = true;
  resetView();
  next();
};
$('pgn').onclick = async () => {
  const names = [`Stockfish 19 (${elo})`, 'Me'];
  const d = new Date();
  game.setHeader('White', names[user === 'w' ? 1 : 0]);
  game.setHeader('Black', names[user === 'w' ? 0 : 1]);
  game.setHeader('Date', [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('.'));
  if (resigned) game.setHeader('Result', user === 'w' ? '0-1' : '1-0');
  await navigator.clipboard.writeText(game.pgn());
  $('pgn').textContent = 'Copied';
  setTimeout(() => { $('pgn').textContent = 'Copy PGN'; }, 1500);
};

function eloPicker(root, onChange = () => {}) {
  const make = (tag, props) => Object.assign(document.createElement(tag), props);
  const out = make('output', {}), note = make('p', {}), presets = make('div', { className: 'presets' });
  const slider = make('input', { type: 'range', min: MIN_ELO, max: MAX_ELO, step: 10 });
  slider.setAttribute('aria-label', 'Stockfish Elo');
  const show = () => {
    out.textContent = slider.value;
    note.textContent = Number(slider.value) < STOCKFISH_MIN ? 'Levels below 1320 are an estimate.' : '';
  };
  slider.oninput = show;
  slider.onchange = () => { show(); onChange(Number(slider.value)); };
  for (const value of [1000, 1200, 1300, 1500, 1800, 2200]) {
    presets.append(make('button', {
      type: 'button', textContent: value, onclick: () => { slider.value = value; slider.onchange(); },
    }));
  }
  root.append(out, slider, presets, note);
  return { get: () => Number(slider.value), set: (value) => { slider.value = value; show(); } };
}

const setupElo = eloPicker($('setup-elo'));

const scannedFen = () => placementToFen(scanned.placement, scanned.turn);

function showPosition() {
  $('position').hidden = !scanned;
  $('random').hidden = !!scanned;
  $('setup-title').textContent = scanned ? 'Play this position' : 'New game';
  $('start').disabled = false;
  if (!scanned) return;
  const side = document.querySelector('input[name=side]:checked').value;
  const placement = side === 'b' ? flipPlacement(scanned.placement) : scanned.placement;
  const cells = [...placement.replaceAll('/', '').replace(/\d/g, (d) => '.'.repeat(Number(d)))];
  $('preview').replaceChildren(...cells.map((c, i) => {
    const cell = document.createElement('div');
    if ((i + Math.floor(i / 8)) % 2) cell.className = 'dark';
    if (c !== '.') {
      const img = document.createElement('img');
      img.src = `pieces/${c === c.toUpperCase() ? 'w' : 'b'}${c.toUpperCase()}.svg`;
      img.alt = '';
      cell.append(img);
    }
    return cell;
  }));
  $('preview').setAttribute('aria-label', `Position: ${scanned.placement}`);
  document.querySelector(`input[name=turn][value=${scanned.turn}]`).checked = true;
  const problem = positionProblem(scannedFen());
  $('position-note').textContent = problem || (scanned.reliable
    ? `${side === 'w' ? 'White' : 'Black'} is at the bottom. Check the pieces and who is to move.`
    : 'Some squares were hard to read. Compare the pieces with the page before you start.');
  $('position-note').className = problem || !scanned.reliable ? 'bad' : '';
  $('start').disabled = !!problem;
}

function replayPosition() {
  const [placement, turn] = startFen.split(' ');
  openSetup({ placement, turn, side: user, reliable: true });
}

$('scan').onclick = async () => {
  scanMessage = 'Reading the board.';
  $('scan').disabled = true;
  render();
  try {
    const found = await scanPage();
    found.turn = turnOf(found);
    scanMessage = '';
    openSetup(found);
  } catch (e) {
    scanMessage = e.message;
  }
  $('scan').disabled = false;
  render();
};

for (const input of document.querySelectorAll('input[name=turn]')) {
  input.onchange = () => { scanned.turn = input.value; showPosition(); };
}
for (const input of document.querySelectorAll('input[name=side]')) input.onchange = showPosition;
$('rotate').onclick = () => {
  scanned.placement = flipPlacement(scanned.placement);
  const side = document.querySelector('input[name=side]:checked').value === 'w' ? 'b' : 'w';
  document.querySelector(`input[name=side][value=${side}]`).checked = true;
  showPosition();
};

function openSetup(position = null) {
  if ($('setup').open) return;
  scanned = position;
  setupElo.set(settings.elo);
  document.querySelector(`input[name=side][value=${scanned?.side ?? settings.side}]`).checked = true;
  showPosition();
  $('setup').returnValue = '';
  $('setup').showModal();
}
$('new').onclick = () => openSetup();
$('setup').onclose = () => {
  if ($('setup').returnValue !== 'start') return;
  settings.elo = setupElo.get();
  homeElo.set(settings.elo);
  const side = document.querySelector('input[name=side]:checked').value;
  if (!scanned) settings.side = side;
  store('settings', settings);
  newGame(scanned ? scannedFen() : START, side);
};

for (const [name, key] of [['hint-turn', 'hintTurn'], ['hint-by', 'hintBy']]) {
  for (const input of document.querySelectorAll(`input[name=${name}]`)) {
    input.checked = input.value === settings[key];
    input.onchange = () => { settings[key] = input.value; store('settings', settings); };
  }
}

function showHints(on) {
  $('hint-watch').checked = on;
  $('hint-options').hidden = !on;
  $('hint-message').textContent = on ? localStorage.getItem('hintMessage') : '';
}

$('hint-watch').onchange = async (e) => {
  const on = e.target.checked;
  if (on) localStorage.setItem('hintMessage', 'Reading the board.');
  store('settings', settings);
  showHints(on);
  await background(on ? 'startHints' : 'stopHints');
};
addEventListener('storage', (e) => {
  if (e.key === 'hintMessage' && $('hint-watch').checked) $('hint-message').textContent = e.newValue;
});
background('hintsOn').then(showHints);

$('auto-mode').value = settings.autoMode;
$('auto-value').value = settings.autoValue;
$('auto-next').checked = settings.autoNext;
const showAutoValue = () => { $('auto-value-row').hidden = settings.autoMode === 'default'; };
showAutoValue();
$('auto-mode').onchange = () => {
  settings.autoMode = $('auto-mode').value;
  settings.autoValue = { movetime: 20, depth: 3, nodes: 2000 }[settings.autoMode] ?? settings.autoValue;
  $('auto-value').value = settings.autoValue;
  showAutoValue();
  store('settings', settings);
};
$('auto-value').onchange = () => {
  const v = Math.round(Number($('auto-value').value));
  if (v > 0) { settings.autoValue = v; store('settings', settings); }
  $('auto-value').value = settings.autoValue;
};
$('auto-gambit').append(...Object.entries(WHITE_GAMBITS).map(([id, g]) => new Option(g.name, id)));
$('auto-gambit').value = settings.autoGambit;
$('auto-gambit').onchange = () => { settings.autoGambit = $('auto-gambit').value; store('settings', settings); };
const showAutoDelay = () => {
  $('auto-min-ms').value = settings.autoMinMs;
  $('auto-max-ms').value = settings.autoMaxMs;
};
showAutoDelay();
// Min above max (or max below min) moves the other one along with it.
const setAutoDelay = (key, input) => {
  const v = Math.round(input.valueAsNumber);
  if (v >= 0) {
    settings[key] = v;
    if (settings.autoMinMs > settings.autoMaxMs) settings.autoMinMs = settings.autoMaxMs = v;
    store('settings', settings);
  }
  showAutoDelay();
};
$('auto-min-ms').onchange = (e) => setAutoDelay('autoMinMs', e.target);
$('auto-max-ms').onchange = (e) => setAutoDelay('autoMaxMs', e.target);
const showSpeedUp = () => {
  $('auto-speed-up').value = settings.autoSpeedUp;
  $('auto-speed-up-moves').value = settings.autoSpeedUpMoves;
  $('auto-speed-up-row').hidden = settings.autoSpeedUp === 'off';
};
showSpeedUp();
$('auto-speed-up').onchange = () => {
  settings.autoSpeedUp = $('auto-speed-up').value;
  store('settings', settings);
  showSpeedUp();
};
$('auto-speed-up-moves').onchange = () => {
  const v = Math.round($('auto-speed-up-moves').valueAsNumber);
  if (v > 0) { settings.autoSpeedUpMoves = v; store('settings', settings); }
  showSpeedUp();
};
$('auto-next').onchange = () => { settings.autoNext = $('auto-next').checked; store('settings', settings); };

function showAuto(on) {
  $('auto-watch').checked = on;
  $('auto-options').hidden = !on;
  $('auto-message').textContent = on ? localStorage.getItem('autoMessage') : '';
}

$('auto-watch').onchange = async (e) => {
  const on = e.target.checked;
  if (on) {
    localStorage.setItem('autoMessage', 'Looking for a board.');
    showHints(false);
  }
  store('settings', settings);
  showAuto(on);
  await background(on ? 'startAuto' : 'stopAuto');
};
$('hint-watch').addEventListener('change', () => { if ($('hint-watch').checked) showAuto(false); });

const autoGames = () => load('autoGames', []);
const eloGain = (s) => (s <= 0 ? '−∞' : s >= 1 ? '+∞' : `${s > 0.5 ? '+' : ''}${Math.round(-400 * Math.log10(1 / s - 1))}`);

function showAutoResults() {
  const groups = new Map();
  for (const g of autoGames()) {
    const t = groups.get(g.setting) ?? { w: 0, d: 0, l: 0, ms: 0, depth: 0, moves: 0 };
    if (g.points === 1) t.w++; else if (g.points === 0) t.l++; else t.d++;
    t.ms += g.ms * g.moves; t.depth += g.depth * g.moves; t.moves += g.moves;
    groups.set(g.setting, t);
  }
  $('auto-results').hidden = !groups.size;
  $('auto-stats').tBodies[0].replaceChildren(...[...groups].map(([setting, t]) => {
    const n = t.w + t.d + t.l, tr = document.createElement('tr');
    for (const c of [setting, n, `${t.w}-${t.d}-${t.l}`, eloGain((t.w + t.d / 2) / n),
      Math.round(t.ms / t.moves), (t.depth / t.moves).toFixed(1)]) {
      tr.append(Object.assign(document.createElement('td'), { textContent: c }));
    }
    return tr;
  }));
}
showAutoResults();

$('auto-csv').onclick = async () => {
  const cols = ['date', 'site', 'setting', 'elo', 'mode', 'value', 'side', 'points', 'moves', 'ms', 'depth'];
  const text = [cols.join(','), ...autoGames().map((g) => cols.map((c) => `"${String(g[c] ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
  await navigator.clipboard.writeText(text);
  $('auto-csv').textContent = 'Copied';
  setTimeout(() => { $('auto-csv').textContent = 'Copy CSV'; }, 1500);
};
$('auto-clear').onclick = () => {
  if (!confirm('Delete all auto play results?')) return;
  localStorage.removeItem('autoGames');
  showAutoResults();
};

addEventListener('storage', (e) => {
  if (e.key === 'autoMessage' && $('auto-watch').checked) $('auto-message').textContent = e.newValue;
  if (e.key === 'autoGames') showAutoResults();
});
background('autoOn').then(showAuto);

const homeElo = eloPicker($('home-elo'), (value) => { settings.elo = value; store('settings', settings); });
homeElo.set(settings.elo);

$('open-board').onclick = () => {
  $('home').hidden = true;
  $('game').hidden = false;
  if (!started) { newGame(START, settings.side); return; }
  if (elo !== settings.elo && !isOver()) {
    elo = settings.elo;
    if (plies.length) assisted = true;
  }
  next();
};

$('home-button').onclick = () => {
  $('game').hidden = true;
  $('home').hidden = false;
};

const saved = load('game', null);
if (saved) {
  try {
    startFen = saved.startFen ?? START;
    game = new Chess(startFen);
    for (const san of saved.moves) pushMove(san);
    ({ evals, user, elo, resigned, assisted, counted } = saved);
    started = true;
  } catch {
    startFen = START;
    game = new Chess();
    plies = [];
  }
}
render();
