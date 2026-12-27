import { Chess } from './lib/chess.js'
import { placementToFen, flipPlacement } from './fenshot/fenshot.js'
import { Engine } from './engine.js'
import { background, scanPage } from './scan.js'
import { centre, sanFor, turnOf, followGame } from './position.js'
import { searchWith, pickWeakMove, errorFor } from './strength.js'
import { gambitMove, describeGambit } from './gambits.js'

const START = new Chess().fen()
const REMATCH_APPEAR_MS = 2000
const REMATCH_GONE_MS = 1500
const REMATCH_WAIT_MS = 15000

const say = (text) => localStorage.setItem('autoMessage', text)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const readSettings = () => ({
  elo: 1500,
  autoMode: 'default',
  autoValue: 100,
  autoNext: true,
  autoMinMs: 250,
  autoMaxMs: 5000,
  autoGambit: 'kings',
  autoSpeedUp: 'off',
  autoSpeedUpMoves: 40,
  ...JSON.parse(localStorage.getItem('settings')),
})

const engine = new Engine((m) =>
  say(`Stockfish stopped working: ${m}. Switch auto play off and on.`),
)
engine.start()

// Scores the game at full strength for the bar in the panel. It has its own
// engine so it never holds up the moves being played.
const judge = new Engine(() => showEval(null))
let judged = ''

const showEval = (value) =>
  localStorage.setItem('autoEval', JSON.stringify(value))

async function judgePosition(fen, side) {
  const key = `${fen} ${side}`
  if (judged === key) return
  judged = key
  const c = new Chess(fen)
  const sign = c.turn() === side ? 1 : -1
  if (c.isCheckmate()) return showEval({ cp: sign * -10000, side })
  if (c.isGameOver()) return showEval({ cp: 0, side })
  const result = await judge.search(
    `fen ${fen}`,
    'go movetime 300',
    {},
    () => judged !== key,
  )
  if (judged === key && result?.lines[0])
    showEval({ cp: sign * result.lines[0].cp, side })
}

let game = null
let home = null

async function findTab() {
  if (home !== null) {
    const info = await background('gameInfo', home)
    if (info?.computer) return { tabId: home, info }
  }
  const tabId = await background('activeTab')
  return { tabId, info: await background('gameInfo', tabId) }
}

function newGame(found) {
  const fromStart = followGame(START, found.placement)
  game = {
    tabId: found.tabId,
    side: found.side,
    fen: fromStart ?? placementToFen(found.placement, turnOf(found)),
    moves: 0,
    answered: new Map(),
    over: false,
    overAt: 0,
    resultText: '',
    rematchState: 'idle',
    rematchAt: 0,
    sawPending: false,
    nextAt: 0,
  }
}

function track(found) {
  const followed =
    game &&
    !game.over &&
    game.tabId === found.tabId &&
    game.side === found.side &&
    followGame(game.fen, found.placement)
  if (followed) game.fen = followed
  else if (
    !game ||
    game.tabId !== found.tabId ||
    game.side !== found.side ||
    found.placement !== game.fen.split(' ')[0]
  ) {
    newGame(found)
  }
  return game.fen
}

function pointsFor(fen, info, side) {
  const c = new Chess(fen)
  if (c.isCheckmate()) return c.turn() === side ? 0 : 1
  if (c.isStalemate() || c.isInsufficientMaterial()) return 0.5
  const t = info.result ?? ''
  const won = (color) => (color === side ? 1 : 0)
  if (/½|1\/2|draw|stalemate|repetition|insufficient|agree|50/i.test(t))
    return 0.5
  if (/\b1-0\b|white won|white wins/i.test(t)) return won('w')
  if (/\b0-1\b|black won|black wins/i.test(t)) return won('b')
  if (/you won|you win/i.test(t)) return 1
  if (/you lost|you lose/i.test(t)) return 0
  return null
}

function endGame(fen, info) {
  if (game.over) return
  game.over = true
  game.overAt = Date.now()
  game.rematchState = 'idle'
  game.rematchAt = 0
  game.sawPending = false
  const points = pointsFor(fen, info, game.side)
  const result = { 1: 'won', 0.5: 'draw', 0: 'lost' }[points]
  game.resultText = result ? `Game over: ${result}.` : 'Game over.'
  say(game.resultText)
}

async function nextGameStep(tabId) {
  const state = await background('nextGameState', tabId)
  if (!state) return

  const now = Date.now()

  if (game.rematchState === 'idle') {
    if (state.rematchDeclined) {
      game.rematchState = 'done'
    } else if (state.rematchPending) {
      game.rematchState = 'waiting'
      game.rematchAt = now
      game.sawPending = true
      say(`${game.resultText} Waiting for rematch...`)
      return
    } else if (state.rematch) {
      await background('clickPoint', tabId, state.rematch)
      game.rematchState = 'waiting'
      game.rematchAt = now
      game.sawPending = false
      say(`${game.resultText} Offered rematch.`)
      return
    } else if (now - game.overAt < REMATCH_APPEAR_MS) {
      return
    } else {
      game.rematchState = 'done'
    }
  }

  if (game.rematchState === 'waiting') {
    const elapsed = now - game.rematchAt
    if (state.rematchPending) game.sawPending = true

    const declined =
      state.rematchDeclined ||
      (game.sawPending && !!state.rematch) ||
      (!state.rematch &&
        !state.rematchPending &&
        !!state.newGame &&
        elapsed >= REMATCH_GONE_MS)

    if (declined || elapsed >= REMATCH_WAIT_MS) {
      game.rematchState = 'done'
    } else {
      const left = Math.ceil((REMATCH_WAIT_MS - elapsed) / 1000)
      say(`${game.resultText} Waiting for rematch (${left}s left)...`)
      return
    }
  }

  if (game.rematchState === 'done' && now >= game.nextAt) {
    game.nextAt = now + 5000
    if (state.newGame) {
      await background('clickPoint', tabId, state.newGame)
      say(`${game.resultText} Starting a new game.`)
    } else {
      say('Game over. Start the next game and auto play will carry on.')
    }
  }
}

// Share of the set delay left after `played` moves: 1 at the start, down to
// FASTEST at `over` moves, then level.
const FASTEST = 0.1
function delayScale(mode, played, over) {
  const t = Math.min(played / over, 1)
  if (mode === 'linear') return 1 - (1 - FASTEST) * t
  if (mode === 'exponential') return FASTEST ** t
  return 1
}

async function play(found, fen, settings) {
  let uci = game.answered.get(fen)
  const gambit = uci ? null : gambitMove(fen, found.side, settings.autoGambit)
  if (gambit) {
    uci = gambit
    game.answered.set(fen, uci)
    game.moves++
    say(
      `Played ${sanFor(fen, uci)} (${describeGambit(found.side, settings.autoGambit)}).`,
    )
  } else if (!uci) {
    const plan = searchWith(settings.elo, settings.autoMode, settings.autoValue)
    const started = performance.now()
    const result = await engine.search(`fen ${fen}`, plan.go, plan.options)
    const ms = performance.now() - started
    uci = plan.weak
      ? pickWeakMove(result.lines, errorFor(settings.elo))
      : result.best
    if (!uci || uci === '(none)') return
    game.answered.set(fen, uci)
    game.moves++
    say(
      `Played ${sanFor(fen, uci)} in ${Math.round(ms)} ms, depth ${result.lines[0]?.depth ?? '?'}.`,
    )
  }

  // Add a random delay between the min and max set in the panel
  const scale = delayScale(
    settings.autoSpeedUp,
    game.moves - 1,
    settings.autoSpeedUpMoves,
  )
  const minMs = Math.round(settings.autoMinMs * scale)
  const maxMs = Math.round(settings.autoMaxMs * scale)
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs
  await sleep(delay)

  const from = uci.slice(0, 2),
    to = uci.slice(2, 4)
  const cells = [centre(from, found.side), centre(to, found.side)]
  if (uci[4]) cells.push(centre(to, found.side))
  await background('clickBoard', found.tabId, found.box, cells)
}

async function scanPicture(tabId) {
  const look = async () => {
    const found = await scanPage(null, tabId)
    if (found.tabId !== tabId) return null
    if (
      game &&
      !game.over &&
      game.tabId === tabId &&
      found.side !== game.side
    ) {
      const flipped = flipPlacement(found.placement)
      if (followGame(game.fen, flipped))
        return { ...found, placement: flipped, side: game.side }
    }
    return found
  }
  const found = await look()
  if (!found) return null
  if (
    game &&
    !game.over &&
    game.tabId === tabId &&
    game.side === found.side &&
    followGame(game.fen, found.placement)
  )
    return found
  await sleep(400)
  const again = await look()
  return again?.placement === found.placement && again.side === found.side
    ? again
    : null
}

async function step() {
  const settings = readSettings()
  const { tabId, info } = await findTab()
  if (!info)
    throw new Error(
      'Stockside cannot read this page. Open a normal website with a chess board.',
    )
  if (!info.computer) {
    throw new Error(
      `People play each other on this site, so auto play only plays its computer here. This page (${info.site}${info.path}) does not look like a game against the computer.`,
    )
  }
  const read = await background('readBoards', tabId)
  const inPage = !!read?.boards.some((b) => b.placement)
  if (!inPage && !info.anySite)
    throw new Error('Cannot read the board on this page yet.')
  const found = inPage
    ? await scanPage({ read, tabId }, tabId)
    : await scanPicture(tabId)
  if (!found) return
  home = tabId
  await background('keepAwake', tabId)
  if (
    inPage &&
    game &&
    !game.over &&
    game.tabId === tabId &&
    !followGame(game.fen, found.placement)
  ) {
    await sleep(80)
    if ((await background('readBoards', tabId))?.sig !== found.sig) return
  }
  const fen = track(found)
  judgePosition(fen, found.side)

  if (info.over || new Chess(fen).isGameOver()) {
    endGame(fen, info)
    if (settings.autoNext) await nextGameStep(tabId)
    await sleep(700)
    return
  }
  const you = found.side === 'w' ? 'White' : 'Black'
  if (fen.split(' ')[1] === found.side) await play(found, fen, settings)
  else say(`Playing ${you} on ${info.site}. Waiting for the computer to move.`)
  if (inPage) await background('boardMoved', tabId, found.count, found.sig)
  else await sleep(600)
}

say('Looking for a board.')
showEval(null)
for (;;) {
  try {
    await step()
  } catch (e) {
    say(e.message)
    await sleep(1000)
  }
}
