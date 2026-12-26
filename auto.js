import { Chess } from "./lib/chess.js";
import { placementToFen, flipPlacement } from "./fenshot/fenshot.js";
import { Engine } from "./engine.js";
import { background, scanPage } from "./scan.js";
import { centre, sanFor, turnOf, followGame } from "./position.js";
import {
  searchWith,
  describeSearch,
  pickWeakMove,
  errorFor,
} from "./strength.js";
import { gambitMove, describeGambit } from "./gambits.js";

const START = new Chess().fen();
const GAMES_KEY = "autoGames";
const KEEP = 5000;

const say = (text) => localStorage.setItem("autoMessage", text);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readSettings = () => ({
  elo: 1500,
  autoMode: "default",
  autoValue: 100,
  autoNext: true,
  autoMinMs: 250,
  autoMaxMs: 5000,
  autoGambit: "kings",
  autoSpeedUp: "off",
  autoSpeedUpMoves: 40,
  ...JSON.parse(localStorage.getItem("settings")),
});
const settingOf = (s, side) =>
  `${describeSearch(s.elo, s.autoMode, s.autoValue)} · ${describeGambit(side, s.autoGambit)}`;

const engine = new Engine((m) =>
  say(`Stockfish stopped working: ${m}. Switch auto play off and on.`),
);
engine.start();

let game = null;

function newGame(found, info, settings) {
  const fromStart = followGame(START, found.placement);
  game = {
    tabId: found.tabId,
    site: info.site,
    side: found.side,
    fen: fromStart ?? placementToFen(found.placement, turnOf(found)),
    setting: settingOf(settings, found.side),
    elo: settings.elo,
    mode: settings.autoMode,
    value: settings.autoValue,
    fromStart: !!fromStart,
    mixed: false,
    moves: 0,
    searched: 0,
    ms: 0,
    depth: 0,
    answered: new Map(),
    over: false,
    nextAt: 0,
  };
}

function track(found, info, settings) {
  const followed =
    game &&
    !game.over &&
    game.tabId === found.tabId &&
    game.side === found.side &&
    followGame(game.fen, found.placement);
  if (followed) game.fen = followed;
  else if (
    !game ||
    game.tabId !== found.tabId ||
    game.side !== found.side ||
    found.placement !== game.fen.split(" ")[0]
  ) {
    newGame(found, info, settings);
  }
  return game.fen;
}

function pointsFor(fen, info, side) {
  const c = new Chess(fen);
  if (c.isCheckmate()) return c.turn() === side ? 0 : 1;
  if (c.isStalemate() || c.isInsufficientMaterial()) return 0.5;
  const t = info.result ?? "";
  const won = (color) => (color === side ? 1 : 0);
  if (/½|1\/2|draw|stalemate|repetition|insufficient|agree|50/i.test(t))
    return 0.5;
  if (/\b1-0\b|white won|white wins/i.test(t)) return won("w");
  if (/\b0-1\b|black won|black wins/i.test(t)) return won("b");
  if (/you won|you win/i.test(t)) return 1;
  if (/you lost|you lose/i.test(t)) return 0;
  return null;
}

function record(fen, info) {
  if (game.over) return;
  game.over = true;
  const points = pointsFor(fen, info, game.side);
  if (!game.fromStart || game.mixed || !game.moves || points === null) {
    say(
      `Game over. Not counted: ${
        !game.fromStart
          ? "it did not start from the first move"
          : game.mixed
            ? "the settings changed during the game"
            : !game.moves
              ? "no moves were played"
              : "the result could not be read"
      }.`,
    );
    return;
  }
  const games = JSON.parse(localStorage.getItem(GAMES_KEY) ?? "[]");
  games.push({
    date: new Date().toISOString(),
    site: game.site,
    setting: game.setting,
    elo: game.elo,
    mode: game.mode,
    value: game.mode === "default" ? null : game.value,
    side: game.side,
    points,
    moves: game.moves,
    ms: Math.round(game.ms / (game.searched || 1)),
    depth: Number((game.depth / (game.searched || 1)).toFixed(2)),
  });
  localStorage.setItem(GAMES_KEY, JSON.stringify(games.slice(-KEEP)));
  say(`Game over: ${points === 1 ? "won" : points === 0 ? "lost" : "draw"}.`);
}

// Share of the set delay left after `played` moves: 1 at the start, down to
// FASTEST at `over` moves, then level.
const FASTEST = 0.1;
function delayScale(mode, played, over) {
  const t = Math.min(played / over, 1);
  if (mode === "linear") return 1 - (1 - FASTEST) * t;
  if (mode === "exponential") return FASTEST ** t;
  return 1;
}

async function play(found, fen, settings) {
  let uci = game.answered.get(fen);
  const gambit = uci
    ? null
    : gambitMove(fen, found.side, settings.autoGambit);
  if (gambit) {
    uci = gambit;
    game.answered.set(fen, uci);
    game.moves++;
    if (settingOf(settings, found.side) !== game.setting) game.mixed = true;
    say(
      `Played ${sanFor(fen, uci)} (${describeGambit(found.side, settings.autoGambit)}).`,
    );
  } else if (!uci) {
    const plan = searchWith(
      settings.elo,
      settings.autoMode,
      settings.autoValue,
    );
    const started = performance.now();
    const result = await engine.search(`fen ${fen}`, plan.go, plan.options);
    const ms = performance.now() - started;
    uci = plan.weak
      ? pickWeakMove(result.lines, errorFor(settings.elo))
      : result.best;
    if (!uci || uci === "(none)") return;
    game.answered.set(fen, uci);
    game.moves++;
    game.searched++;
    game.ms += ms;
    game.depth += result.lines[0]?.depth ?? 0;
    if (settingOf(settings, found.side) !== game.setting) game.mixed = true;
    say(
      `Played ${sanFor(fen, uci)} in ${Math.round(ms)} ms, depth ${result.lines[0]?.depth ?? "?"}.`,
    );
  }

  // Add a random delay between the min and max set in the panel
  const scale = delayScale(
    settings.autoSpeedUp,
    game.moves - 1,
    settings.autoSpeedUpMoves,
  );
  const minMs = Math.round(settings.autoMinMs * scale);
  const maxMs = Math.round(settings.autoMaxMs * scale);
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  await sleep(delay);

  const from = uci.slice(0, 2),
    to = uci.slice(2, 4);
  const cells = [centre(from, found.side), centre(to, found.side)];
  if (uci[4]) cells.push(centre(to, found.side));
  await background("clickBoard", found.tabId, found.box, cells);
}

async function scanPicture(tabId) {
  const look = async () => {
    const found = await scanPage();
    if (found.tabId !== tabId) return null;
    if (
      game &&
      !game.over &&
      game.tabId === tabId &&
      found.side !== game.side
    ) {
      const flipped = flipPlacement(found.placement);
      if (followGame(game.fen, flipped))
        return { ...found, placement: flipped, side: game.side };
    }
    return found;
  };
  const found = await look();
  if (!found) return null;
  if (
    game &&
    !game.over &&
    game.tabId === tabId &&
    game.side === found.side &&
    followGame(game.fen, found.placement)
  )
    return found;
  await sleep(400);
  const again = await look();
  return again?.placement === found.placement && again.side === found.side
    ? again
    : null;
}

async function step() {
  const settings = readSettings();
  const tabId = await background("activeTab");
  const info = await background("gameInfo", tabId);
  if (!info)
    throw new Error(
      "Stockside cannot read this page. Open a normal website with a chess board.",
    );
  if (!info.computer) {
    throw new Error(
      `People play each other on this site, so auto play only plays its computer here. This page (${info.site}${info.path}) does not look like a game against the computer.`,
    );
  }
  const read = await background("readBoards", tabId);
  const inPage = !!read?.boards.some((b) => b.placement);
  if (!inPage && !info.anySite)
    throw new Error("Cannot read the board on this page yet.");
  const found = inPage
    ? await scanPage({ read, tabId })
    : await scanPicture(tabId);
  if (!found) return;
  if (
    inPage &&
    game &&
    !game.over &&
    game.tabId === tabId &&
    !followGame(game.fen, found.placement)
  ) {
    await sleep(80);
    if ((await background("readBoards", tabId))?.sig !== found.sig) return;
  }
  const fen = track(found, info, settings);

  if (info.over || new Chess(fen).isGameOver()) {
    record(fen, info);
    if (settings.autoNext && Date.now() > game.nextAt) {
      game.nextAt = Date.now() + 5000;
      if (!(await background("nextGame", tabId)))
        say("Game over. Start the next game and auto play will carry on.");
    }
    await sleep(700);
    return;
  }
  const you = found.side === "w" ? "White" : "Black";
  if (fen.split(" ")[1] === found.side) await play(found, fen, settings);
  else say(`Playing ${you} on ${info.site}. Waiting for the computer to move.`);
  if (inPage) await background("boardMoved", tabId, found.count, found.sig);
  else await sleep(600);
}

say("Looking for a board.");
for (;;) {
  try {
    await step();
  } catch (e) {
    say(e.message);
    await sleep(1000);
  }
}
