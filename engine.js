import { parseInfo } from './strength.js';

const SCRIPT = 'engine/stockfish-19-lite-single.js';

export class Engine {
  constructor(onError) {
    this.onError = onError;
    this.queue = Promise.resolve();
    this.sent = {};
    this.searching = false;
  }

  start() {
    if (this.worker) return;
    const wasm = new URL(SCRIPT.replace(/\.js$/, '.wasm'), location.href).href;
    this.worker = new Worker(`${SCRIPT}#${encodeURIComponent(wasm)}`);
    this.worker.onmessage = (e) => this.onLine?.(String(e.data));
    this.worker.onerror = (e) => this.onError(e.message || 'Engine failed to load');
    this.worker.postMessage('uci');
  }

  search(position, go, options = {}, isStale = () => false, onInfo = () => {}) {
    const run = () => {
      if (isStale()) return null;
      if (!this.worker) this.start();
      return new Promise((resolve) => {
        const lines = new Map();
        this.onLine = (line) => {
          if (line.startsWith('bestmove')) {
            this.searching = false;
            this.onLine = null;
            const best = line.split(' ')[1];
            resolve({ best, lines: [...lines.values()].sort((a, b) => a.rank - b.rank) });
            return;
          }
          const info = parseInfo(line);
          if (info) { lines.set(info.rank, info); onInfo(info); }
        };
        for (const [name, value] of Object.entries(options)) {
          if (this.sent[name] === value) continue;
          this.sent[name] = value;
          this.worker.postMessage(`setoption name ${name} value ${value}`);
        }
        this.searching = true;
        this.worker.postMessage(`position ${position}`);
        this.worker.postMessage(go);
      });
    };
    this.queue = this.queue.then(run);
    return this.queue;
  }

  stop() {
    if (this.searching) this.worker.postMessage('stop');
  }
}
