import { createRecognizer, resolveOrientation, flipPlacement } from './fenshot/fenshot.js';

const url = (name) => chrome.runtime.getURL(`fenshot/${name}`);
let recognizer = null;

export async function background(action, ...args) {
  const { value, error } = await chrome.runtime.sendMessage({ action, args });
  if (error) throw new Error(error);
  return value;
}

const capture = async (tabId) => {
  const picture = tabId === undefined ? background('capture') : background('captureTab', tabId);
  return createImageBitmap(await (await fetch(await picture)).blob());
};

const SMALL = 64;
function shrink(image, box) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SMALL;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, box.x0 * image.width, box.y0 * image.height,
    (box.x1 - box.x0) * image.width, (box.y1 - box.y0) * image.height, 0, 0, SMALL, SMALL);
  return ctx.getImageData(0, 0, SMALL, SMALL).data;
}

export async function checkBoard({ tabId, box, small, covered, drawn }) {
  try {
    if (await background('activeTab') !== tabId) return { changed: true };
    const removed = drawn && !await background('isDrawn', tabId);
    const image = await capture();
    const clean = !drawn || removed ? image : undefined;
    if (removed) return { changed: true, image: clean };
    const now = shrink(image, box);
    for (let i = 0; i < now.length; i++) {
      if (Math.abs(now[i] - small[i]) < 24) continue;
      const pixel = i >> 2;
      const x = (pixel % SMALL + 0.5) * 8 / SMALL, y = (Math.floor(pixel / SMALL) + 0.5) * 8 / SMALL;
      if (!covered(x, y)) return { changed: true, image: clean };
    }
    return { changed: false };
  } catch {
    return { changed: true };
  }
}

function overlap(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (w <= 0 || h <= 0) return 0;
  const area = (r) => (r.x1 - r.x0) * (r.y1 - r.y0);
  return (w * h) / (area(a) + area(b) - w * h);
}

export function turnFromLastMove(placement, lastMove) {
  if (lastMove.length !== 2) return null;
  const rows = placement.split('/').map((r) => r.replace(/\d/g, (d) => '.'.repeat(Number(d))));
  const pieces = lastMove.map(([col, row]) => rows[row]?.[col]).filter((c) => c && c !== '.');
  if (pieces.length !== 1) return null;
  return pieces[0] === pieces[0].toUpperCase() ? 'b' : 'w';
}

const size = (b) => (b.x1 - b.x0) * (b.y1 - b.y0);

// Scans the tab in front, or `onlyTab` wherever it is.
export async function scanPage(recent, onlyTab) {
  const tabId = onlyTab ?? await background('activeTab');
  const fresh = recent?.read && recent.tabId === tabId ? recent.read : null;
  const { boards, count, sig } = fresh ?? await background('readBoards', tabId) ?? { boards: [], count: 0 };

  const dom = boards.filter((b) => b.placement).sort((a, b) => size(b) - size(a))[0];
  if (dom) {
    return {
      placement: dom.side === 'b' ? flipPlacement(dom.placement) : dom.placement,
      side: dom.side,
      turn: turnFromLastMove(dom.placement, dom.lastMove),
      reliable: true,
      tabId,
      box: { x0: dom.x0, y0: dom.y0, x1: dom.x1, y1: dom.y1 },
      small: null,
      count,
      sig,
      reports: true,
      dom: true,
    };
  }

  const image = recent?.image ?? await capture(onlyTab);

  recognizer ??= createRecognizer({
    modelUrl: url('chess-tiles-v2.onnx'),
    printModelUrl: url('chess-tiles-print-v1.onnx'),
    wasmPaths: { mjs: url('ort-wasm-simd-threaded.mjs'), wasm: url('ort-wasm-simd-threaded.wasm') },
  });
  const read = await recognizer.recognize(image);
  if (!read?.plausible) throw new Error('No board found. Make sure the whole board is visible, then scan again.');

  const { width, height } = read.frame, c = read.corners;
  const box = { x0: c.x0 / width, y0: c.y0 / height, x1: c.x1 / width, y1: c.y1 / height };
  const page = boards.find((b) => overlap(box, b) > 0.6);
  const area = page ? { x0: page.x0, y0: page.y0, x1: page.x1, y1: page.y1 } : box;
  const side = page?.side ?? (resolveOrientation(read.placement).orientation === 'black' ? 'b' : 'w');
  return {
    placement: side === 'b' ? flipPlacement(read.placement) : read.placement,
    side,
    turn: page ? turnFromLastMove(read.placement, page.lastMove) : null,
    reliable: read.reliable,
    tabId,
    box: area,
    small: shrink(image, area),
    count,
    sig,
    reports: !!page,
    dom: false,
  };
}
