import {
  readPageBoards, waitInPage, drawInPage, clearInPage, isDrawnInPage,
  gameInfoInPage, boardPointsInPage, nextGameButtonInPage,
  openPanelInPage, closePanelInPage, clickThroughPanelInPage,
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

// Unlike capture, this also works when the tab is not the one in front.
async function captureTab(tabId) {
  await attach(tabId);
  const { data } = await chrome.debugger.sendCommand({ tabId }, 'Page.captureScreenshot', { format: 'png' });
  return `data:image/png;base64,${data}`;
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
  // Makes the page act as if it is in front, so its timers, drawing and clicks
  // keep working while another tab or window is.
  await chrome.debugger.sendCommand({ tabId }, 'Emulation.setFocusEmulationEnabled', { enabled: true });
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

// Clicks land on the page even where the panel covers it.
async function clickPage(tabId, points) {
  await attach(tabId);
  const covered = await inject(tabId, clickThroughPanelInPage, [points]);
  try {
    for (const point of points) await click(tabId, point);
  } finally {
    if (covered) await inject(tabId, clickThroughPanelInPage).catch(() => {});
  }
}

const actions = {
  activeTab: async () => (await activeTab()).id,
  capture,
  captureTab,
  keepAwake: attach,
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

  panelClosed: () => chrome.storage.session.remove('panelTab'),
  autoOn,
  gameInfo: (tabId) => inject(tabId, gameInfoInPage).catch(() => null),
  clickBoard: async (tabId, box, cells) => {
    const points = await inject(tabId, boardPointsInPage, [box, cells]);
    await clickPage(tabId, points);
  },
  nextGame: async (tabId) => {
    const point = await inject(tabId, nextGameButtonInPage).catch(() => null);
    if (!point) return false;
    await clickPage(tabId, [point]);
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

// The panel floats on the page, because Chrome does not let a toolbar popup be moved.
// Only one is open at a time, so two copies never overwrite each other's settings.
const panelTab = async () => (await chrome.storage.session.get('panelTab')).panelTab;
const closePanel = (tabId) => inject(tabId, closePanelInPage).catch(() => false);
const openPanel = async (tabId) => {
  const { panelAt } = await chrome.storage.local.get('panelAt');
  await inject(tabId, openPanelInPage, [chrome.runtime.getURL(PANEL), panelAt ?? null]);
};

// For pages Chrome keeps extensions out of, such as the new tab page.
async function openPanelWindow(open, tab) {
  if (open) {
    await chrome.windows.update(open.windowId, { focused: true });
    return;
  }
  const from = await chrome.windows.get(tab.windowId);
  await chrome.windows.create({
    url: PANEL, type: 'popup', ...PANEL_SIZE,
    left: Math.max(0, from.left + from.width - PANEL_SIZE.width - 20), top: Math.max(0, from.top + 80),
  });
}

chrome.action.onClicked.addListener(async (tab) => {
  const old = await panelTab();
  const wasOpen = await closePanel(tab.id);
  if (old !== undefined && old !== tab.id) await closePanel(old);
  await chrome.storage.session.remove('panelTab');
  if (wasOpen && old === tab.id) return;
  const popup = (await chrome.runtime.getContexts({ contextTypes: ['TAB'] }))
    .find((c) => c.frameId === 0 && c.documentUrl === chrome.runtime.getURL(PANEL));
  try {
    await openPanel(tab.id);
  } catch {
    await openPanelWindow(popup, tab);
    return;
  }
  await chrome.storage.session.set({ panelTab: tab.id });
  if (popup) await chrome.windows.remove(popup.windowId);
});

// Put the panel back when its tab loads another page.
chrome.tabs.onUpdated.addListener(async (tabId, { status }) => {
  if (status === 'complete' && tabId === await panelTab()) await openPanel(tabId).catch(() => {});
});

chrome.runtime.onMessage.addListener(({ action, args }, sender, reply) => {
  actions[action](...args).then((value) => reply({ value }), (e) => reply({ error: e.message }));
  return true;
});
