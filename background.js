import {
  readPageBoards, waitInPage, drawInPage, clearInPage, isDrawnInPage,
  gameInfoInPage, boardPointsInPage, nextGameButtonInPage,
} from './page.js';

const HINTS = 'hints.html';
const AUTO = 'auto.html';
const PANEL = 'panel.html';
const PANEL_SIZE = { width: 410, height: 660 };
let drawing = Promise.resolve();
let drawnTab = null;

const inject = (tabId, func, args = []) => chrome.scripting.executeScript({ target: { tabId }, func, args })
  .then((r) => r[0].result);

async function activeTab() {
  const window = await chrome.windows.getLastFocused({ populate: true, windowTypes: ['normal'] });
  return window.tabs.find((t) => t.active);
}

let captures = [0, 0];
async function capture() {
  const wait = captures[0] + 1020 - Date.now();
  captures = [captures[1], Date.now() + Math.max(0, wait)];
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  try {
    return await chrome.tabs.captureVisibleTab((await activeTab()).windowId, { format: 'png' });
  } catch {
    throw new Error('Chrome does not allow scanning this page. Try a normal website.');
  }
}

const running = async () => {
  const [doc] = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
  return doc ? (doc.documentUrl.endsWith(AUTO) ? AUTO : HINTS) : null;
};
const hintsOn = async () => (await running()) === HINTS;
const autoOn = async () => (await running()) === AUTO;

async function openHidden(url, justification) {
  const now = await running();
  if (now === url) return false;
  if (now) await chrome.offscreen.closeDocument();
  await chrome.offscreen.createDocument({ url, reasons: ['WORKERS'], justification });
  return true;
}

let debugTab = null;
async function attach(tabId) {
  if (debugTab === tabId) return;
  await detach();
  try {
    await chrome.debugger.attach({ tabId }, '1.3');
  } catch (e) {
    throw new Error(`Chrome would not let Stockside click on this page: ${e.message}`);
  }
  debugTab = tabId;
}
async function detach() {
  if (debugTab === null) return;
  const tabId = debugTab;
  debugTab = null;
  await chrome.debugger.detach({ tabId }).catch(() => {});
}
chrome.debugger.onDetach.addListener(({ tabId }, reason) => {
  if (tabId !== debugTab) return;
  debugTab = null;
  if (reason !== 'canceled_by_user') return;
  actions.stopAuto();
  chrome.runtime.sendMessage({ autoStopped: true }).catch(() => {});
});

async function click(tabId, [x, y]) {
  const send = (type, extra = {}) => chrome.debugger.sendCommand({ tabId }, 'Input.dispatchMouseEvent', { type, x, y, ...extra });
  await send('mouseMoved');
  await send('mousePressed', { button: 'left', buttons: 1, clickCount: 1 });
  await send('mouseReleased', { button: 'left', buttons: 0, clickCount: 1 });
}

const actions = {
  activeTab: async () => (await activeTab()).id,
  capture,
  readBoards: (tabId) => inject(tabId, readPageBoards).catch(() => null),
  boardMoved: (tabId, count, sig) => inject(tabId, waitInPage, [count, sig]).catch(() => true),
  isDrawn: (tabId) => inject(tabId, isDrawnInPage).catch(() => false),
  clear: (tabId) => inject(tabId, clearInPage).catch(() => {}),
  draw: (tabId, box, path) => {
    drawnTab = tabId;
    drawing = inject(tabId, drawInPage, [box, path]).then(() => true, () => false);
    return drawing;
  },
  hintsOn,
  startHints: async () => {
    if (await autoOn()) await actions.stopAuto();
    if (!await openHidden(HINTS, 'Runs Stockfish and the board reader while hint mode is on.')) return;
    chrome.action.setBadgeText({ text: 'ON' });
  },
  stopHints: async () => {
    if (await hintsOn()) await chrome.offscreen.closeDocument();
    chrome.action.setBadgeText({ text: '' });
    await drawing;
    if (drawnTab !== null) await actions.clear(drawnTab);
    drawnTab = null;
  },

  autoOn,
  gameInfo: (tabId) => inject(tabId, gameInfoInPage).catch(() => null),
  clickBoard: async (tabId, box, cells) => {
    const points = await inject(tabId, boardPointsInPage, [box, cells]);
    await attach(tabId);
    for (const point of points) await click(tabId, point);
  },
  nextGame: async (tabId) => {
    const point = await inject(tabId, nextGameButtonInPage).catch(() => null);
    if (!point) return false;
    await attach(tabId);
    await click(tabId, point);
    return true;
  },
  startAuto: async () => {
    if (await hintsOn()) await actions.stopHints();
    if (!await openHidden(AUTO, 'Runs Stockfish and reads the board while auto play is on.')) return;
    chrome.action.setBadgeText({ text: 'AUTO' });
  },
  stopAuto: async () => {
    if (await autoOn()) await chrome.offscreen.closeDocument();
    chrome.action.setBadgeText({ text: '' });
    await detach();
  },
};

// The panel is a window of its own, because Chrome does not let a toolbar popup be moved.
chrome.action.onClicked.addListener(async (tab) => {
  const open = (await chrome.runtime.getContexts({ contextTypes: ['TAB'] }))
    .find((c) => c.documentUrl === chrome.runtime.getURL(PANEL));
  if (open) {
    await chrome.windows.update(open.windowId, { focused: true });
    return;
  }
  const from = await chrome.windows.get(tab.windowId);
  await chrome.windows.create({
    url: PANEL, type: 'popup', ...PANEL_SIZE,
    left: Math.max(0, from.left + from.width - PANEL_SIZE.width - 20), top: Math.max(0, from.top + 80),
  });
});

chrome.runtime.onMessage.addListener(({ action, args }, sender, reply) => {
  actions[action](...args).then((value) => reply({ value }), (e) => reply({ error: e.message }));
  return true;
});
