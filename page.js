export async function readPageBoards() {
  if (!window.stocksideRead) {
    const NAME = {
      pawn: 'p',
      knight: 'n',
      bishop: 'b',
      rook: 'r',
      queen: 'q',
      king: 'k',
    }
    const toPlacement = (grid) =>
      grid
        .map((row) =>
          row
            .map((c) => c || '1')
            .join('')
            .replace(/1+/g, (ones) => String(ones.length)),
        )
        .join('/')
    const emptyGrid = () => Array.from({ length: 8 }, () => Array(8).fill(''))
    const kingsOk = (p) =>
      (p.match(/K/g) ?? []).length === 1 && (p.match(/k/g) ?? []).length === 1

    const readLichess = (boardEl, r) => {
      const grid = emptyGrid(),
        size = r.width / 8
      for (const el of boardEl.querySelectorAll('piece')) {
        const cls = el.classList
        if (
          cls.contains('ghost') ||
          cls.contains('fading') ||
          cls.contains('dragging') ||
          el.closest('#promotion-choice')
        )
          continue
        const color = cls.contains('white')
          ? 'w'
          : cls.contains('black')
            ? 'b'
            : null
        const type = Object.keys(NAME).find((n) => cls.contains(n))
        if (!color || !type) continue
        const m = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(
          el.style.transform,
        )
        if (!m) return null
        const col = Math.round(Number(m[1]) / size),
          row = Math.round(Number(m[2]) / size)
        if (col < 0 || col > 7 || row < 0 || row > 7) continue
        grid[row][col] = color === 'w' ? NAME[type].toUpperCase() : NAME[type]
      }
      return grid
    }

    const readChessCom = (boardEl, flipped) => {
      const grid = emptyGrid()
      for (const el of boardEl.querySelectorAll('.piece')) {
        if (
          el.classList.contains('dragging') ||
          el.closest('.promotion-window')
        )
          continue
        const kind = [...el.classList].find((c) => /^[wb][pnbrqk]$/.test(c))
        const sq = [...el.classList].find((c) => /^square-[1-8][1-8]$/.test(c))
        if (!kind || !sq) continue
        const file = Number(sq[7]) - 1,
          rank = Number(sq[8]) - 1
        const col = flipped ? 7 - file : file,
          row = flipped ? rank : 7 - rank
        grid[row][col] = kind[0] === 'w' ? kind[1].toUpperCase() : kind[1]
      }
      return grid
    }

    window.stocksideRead = () => {
      const boards = []
      const add = (el, side, marks, grid) => {
        const r = el.getBoundingClientRect()
        if (r.width < 40 || r.height < 40) return
        const lastMove = [...marks].map((m) => {
          const s = m.getBoundingClientRect()
          return [
            Math.floor(((s.left + s.width / 2 - r.left) / r.width) * 8),
            Math.floor(((s.top + s.height / 2 - r.top) / r.height) * 8),
          ]
        })
        let placement = grid ? toPlacement(grid) : null
        if (placement && !kingsOk(placement)) placement = null
        boards.push({
          x0: r.left / innerWidth,
          y0: r.top / innerHeight,
          x1: r.right / innerWidth,
          y1: r.bottom / innerHeight,
          side,
          lastMove,
          placement,
        })
      }
      for (const el of document.querySelectorAll('.cg-wrap')) {
        const board = el.querySelector('cg-board') ?? el
        const r = board.getBoundingClientRect()
        add(
          board,
          el.classList.contains('orientation-black') ? 'b' : 'w',
          el.querySelectorAll('square.last-move'),
          r.width ? readLichess(board, r) : null,
        )
      }
      for (const el of document.querySelectorAll(
        'wc-chess-board, chess-board',
      )) {
        const flipped = el.classList.contains('flipped')
        add(
          el,
          flipped ? 'b' : 'w',
          el.querySelectorAll('.highlight'),
          readChessCom(el, flipped),
        )
      }
      const sig = boards.map((b) => `${b.placement}|${b.side}`).join(',')
      const moving = !!document.querySelector(
        '.cg-wrap piece.anim, .cg-wrap piece.dragging,' +
          ' wc-chess-board .piece.dragging, chess-board .piece.dragging',
      )
      return { boards, count: window.stocksideWatch?.count ?? 0, sig, moving }
    }
  }

  if (!window.stocksideWatch) {
    const watch = (window.stocksideWatch = { count: 0, last: 0 })
    new MutationObserver((records) => {
      const onBoard = (r) =>
        (r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest(
          '.cg-wrap, wc-chess-board, chess-board',
        )
      if (records.some(onBoard)) {
        watch.count++
        watch.last = Date.now()
      }
    }).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    })
  }

  const read = window.stocksideRead()
  if (!read.boards.some((b) => b.placement)) {
    const old = document.getElementById('stockside-hint')
    if (old) {
      old.remove()
      await new Promise((r) => {
        requestAnimationFrame(() => requestAnimationFrame(r))
        setTimeout(r, 200)
      })
    }
  }
  return read
}

export function waitInPage(count, sig) {
  const start = Date.now()
  let seen = count
  return new Promise((resolve) => {
    const look = () => {
      const { count: now, last } = window.stocksideWatch ?? {
        count: seen,
        last: 0,
      }
      if (
        now !== seen &&
        (Date.now() - last > 40 || Date.now() - start > 1500)
      ) {
        const read = window.stocksideRead?.()
        if (read?.moving) {
          if (Date.now() - start > 2000) resolve(false)
          else setTimeout(look, 8)
          return
        }
        if (!read?.boards.some((b) => b.placement)) {
          resolve(true)
          return
        }
        if (read.sig !== sig) {
          document.getElementById('stockside-hint')?.remove()
          resolve(read)
          return
        }
        seen = now
      }
      if (Date.now() - start > 2000) resolve(false)
      else setTimeout(look, 8)
    }
    look()
  })
}

export function drawInPage(box, path) {
  const id = 'stockside-hint',
    ns = 'http://www.w3.org/2000/svg'
  document.getElementById(id)?.remove()
  const svg = document.createElementNS(ns, 'svg')
  svg.id = id
  svg.setAttribute('viewBox', '0 0 8 8')
  svg.setAttribute('preserveAspectRatio', 'none')
  const style = {
    position: 'absolute',
    margin: '0',
    'pointer-events': 'none',
    'z-index': '2147483647',
    width: `${(box.x1 - box.x0) * innerWidth}px`,
    height: `${(box.y1 - box.y0) * innerHeight}px`,
    'max-width': 'none',
    display: 'block',
    left: '0',
    top: '0',
  }
  for (const [name, value] of Object.entries(style))
    svg.style.setProperty(name, value, 'important')
  const arrow = document.createElementNS(ns, 'path')
  arrow.setAttribute('d', path)
  arrow.setAttribute('fill', '#1f4596')
  arrow.setAttribute('opacity', '0.85')
  svg.append(arrow)
  document.documentElement.append(svg)
  const at = svg.getBoundingClientRect()
  svg.style.setProperty(
    'left',
    `${box.x0 * innerWidth - at.left}px`,
    'important',
  )
  svg.style.setProperty(
    'top',
    `${box.y0 * innerHeight - at.top}px`,
    'important',
  )
  addEventListener('pointerdown', () => svg.remove(), {
    once: true,
    capture: true,
  })
}

export const clearInPage = () =>
  document.getElementById('stockside-hint')?.remove()
export const isDrawnInPage = () => !!document.getElementById('stockside-hint')

export function gameInfoInPage() {
  const host = location.hostname.replace(/^www\./, '')
  const path = location.pathname
  const text = (sel) =>
    [...document.querySelectorAll(sel)].map((e) => e.textContent).join(' | ')
  const visible = (el) => !!el && el.getClientRects().length > 0
  const on = (domain) => host === domain || host.endsWith(`.${domain}`)

  if (on('lichess.org')) {
    const result = text('.result-wrap .result').trim()
    return {
      site: 'lichess.org',
      path,
      computer: true,
      over: !!result,
      result,
    }
  }

  if (on('chess.com')) {
    const words =
      /won|wins|lost|draw|stalemate|checkmate|resign|timeout|abandon|aborted|repetition|insufficient/i
    const modal = [
      ...document.querySelectorAll(
        '.game-over-modal-content, [class*="game-over-modal"]',
      ),
    ].find((el) => visible(el) && words.test(el.textContent))
    return {
      site: 'chess.com',
      path,
      computer: true,
      over: !!modal,
      result: modal ? modal.textContent.replace(/\s+/g, ' ').trim() : '',
    }
  }

  return {
    site: host || 'this page',
    path,
    computer: true,
    over: false,
    result: '',
    anySite: true,
  }
}

export function boardPointsInPage(box, cells) {
  const w = ((box.x1 - box.x0) * innerWidth) / 8,
    h = ((box.y1 - box.y0) * innerHeight) / 8
  return cells.map(([x, y]) => [
    box.x0 * innerWidth + x * w,
    box.y0 * innerHeight + y * h,
  ])
}

export function nextGameStateInPage() {
  const allButtons = [...document.querySelectorAll('button, a, [role=button]')]
  const postGameScope = document.querySelectorAll(
    '.game-over-modal-content, [class*="game-over-modal"], .follow-up, .rcontrols, .result-wrap',
  )
  const scopedButtons = [...postGameScope].flatMap((root) => [
    ...root.querySelectorAll('button, a, [role=button]'),
  ])
  const pools = scopedButtons.length
    ? [scopedButtons, allButtons]
    : [allButtons]

  const labelOf = (el) =>
    (el.textContent.trim() || el.getAttribute('aria-label') || '').replace(
      /\s+/g,
      ' ',
    )
  const centerOf = (el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
      ? [r.left + r.width / 2, r.top + r.height / 2]
      : null
  }
  const enabled = (el) =>
    !el.disabled && el.getAttribute('aria-disabled') !== 'true'
  const isBusy = (el) => !enabled(el) || el.getAttribute('aria-busy') === 'true'

  const find = (patterns, allowDisabled = false) => {
    for (const pool of pools) {
      for (const want of patterns) {
        for (const el of pool) {
          if (!allowDisabled && !enabled(el)) continue
          const point = centerOf(el)
          if (point && want.test(labelOf(el)))
            return { point, el, label: labelOf(el) }
        }
      }
    }
    return null
  }

  // Detect explicit decline/cancel/leave text outside chat boxes.
  const declinedRe =
    /\b(rematch\s+(?:offer\s+)?declined|declined\s+(?:the\s+|your\s+)?rematch|challenge\s+cancel(?:l)?ed|opponent\s+(?:has\s+)?declined|opponent\s+(?:has\s+)?left)\b/i
  const statusEls = document.querySelectorAll(
    '.game-over-modal-content, [class*="game-over-modal"], .follow-up, .rcontrols, .result-wrap, [role="alert"], [role="status"], [class*="toast"], [class*="notification"], [class*="rematch"]',
  )
  const rematchDeclined = [...statusEls].some((el) => {
    if (el.closest(".chat, .mchat, [class*='chat']")) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && declinedRe.test(el.textContent)
  })

  const cancelOrWaiting = find(
    [
      /^cancel\s+rematch$/i,
      /^rematch\s+(sent|requested|pending|offered)$/i,
      /^waiting\b.*rematch/i,
    ],
    true,
  )
  const rematchAny = find([/^(accept\s+)?rematch\??$/i], true)
  const rematchEnabled =
    rematchAny && !isBusy(rematchAny.el) ? rematchAny.point : null
  const rematchPending =
    !!cancelOrWaiting || (!!rematchAny && isBusy(rematchAny.el))

  const newGameMatch = find([
    /^new game$/i,
    /^new opponent$/i,
    /^play again$/i,
    /^new \d+\s*(min|\||\/|\+)/i,
  ])

  return {
    rematch: rematchEnabled,
    rematchPending,
    rematchDeclined,
    newGame: newGameMatch?.point ?? null,
  }
}

export function openPanelInPage(url, at) {
  const id = 'stockside-panel'
  if (document.getElementById(id)) return
  const BAR = 28
  const dark = matchMedia('(prefers-color-scheme: dark)').matches
  const make = (tag, style, parent) => {
    const el = document.createElement(tag)
    for (const [name, value] of Object.entries(style))
      el.style.setProperty(name, value, 'important')
    parent.append(el)
    return el
  }

  const host = document.createElement('div')
  host.id = id
  for (const [name, value] of Object.entries({
    all: 'initial',
    position: 'fixed',
    width: '380px',
    'z-index': '2147483647',
    'border-radius': '8px',
    overflow: 'hidden',
    'box-shadow': '0 6px 24px rgba(0, 0, 0, .4)',
  }))
    host.style.setProperty(name, value, 'important')
  const root = host.attachShadow({ mode: 'closed' })

  const bar = make(
    'div',
    {
      height: `${BAR}px`,
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'space-between',
      padding: '0 4px 0 10px',
      'box-sizing': 'border-box',
      background: dark ? '#42544a' : '#c3cdc5',
      color: dark ? '#e6ece7' : '#1a2a22',
      font: '14px/1 sans-serif',
      cursor: 'grab',
      'touch-action': 'none',
      'user-select': 'none',
    },
    root,
  )
  make('span', {}, bar).textContent = '\u2807\u2807 Drag to move'
  const close = make(
    'button',
    {
      border: '0',
      background: 'transparent',
      color: 'inherit',
      font: '18px/1 sans-serif',
      padding: '4px 8px',
      cursor: 'pointer',
    },
    bar,
  )
  close.textContent = '\u00d7'
  close.setAttribute('aria-label', 'Close Stockside')
  const frame = make(
    'iframe',
    { display: 'block', width: '100%', border: '0' },
    root,
  )
  frame.title = 'Stockside'
  frame.src = url

  let left = at?.left ?? innerWidth - 400,
    top = at?.top ?? 20
  // Keeps the bar in reach, whatever the size of the window.
  const place = () => {
    const height = Math.max(120, Math.min(600, innerHeight - BAR - 16))
    frame.style.setProperty('height', `${height}px`, 'important')
    const x = Math.max(0, Math.min(left, innerWidth - 380))
    const y = Math.max(0, Math.min(top, innerHeight - BAR))
    host.style.setProperty('left', `${x}px`, 'important')
    host.style.setProperty('top', `${y}px`, 'important')
    return { left: x, top: y }
  }
  place()
  const resized = () => {
    if (host.isConnected) place()
    else removeEventListener('resize', resized)
  }
  addEventListener('resize', resized)

  close.onclick = () => {
    host.remove()
    chrome.runtime.sendMessage({ action: 'panelClosed', args: [] })
  }
  let grip = null
  bar.onpointerdown = (e) => {
    if (e.button !== 0 || e.target === close) return
    const r = host.getBoundingClientRect()
    grip = { x: e.clientX - r.left, y: e.clientY - r.top }
    bar.setPointerCapture(e.pointerId)
    bar.style.setProperty('cursor', 'grabbing', 'important')
  }
  bar.onpointermove = (e) => {
    if (!grip) return
    left = e.clientX - grip.x
    top = e.clientY - grip.y
    place()
  }
  bar.onlostpointercapture = () => {
    if (!grip) return
    grip = null
    bar.style.setProperty('cursor', 'grab', 'important')
    ;({ left, top } = place())
    chrome.storage.local.set({ panelAt: { left, top } })
  }
  document.documentElement.append(host)
}

export function closePanelInPage() {
  const host = document.getElementById('stockside-panel')
  host?.remove()
  return !!host
}

// Lets clicks at these points through the panel. Call it with none to undo that.
export async function clickThroughPanelInPage(points) {
  const host = document.getElementById('stockside-panel')
  if (!host) return false
  const r = host.getBoundingClientRect()
  const covered = !!points?.some(
    ([x, y]) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom,
  )
  host.style.setProperty(
    'pointer-events',
    covered ? 'none' : 'auto',
    'important',
  )
  if (covered) await new Promise((done) => setTimeout(done, 50))
  return covered
}