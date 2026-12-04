// CDP injector: mounts the offline White Chrome Dino Runner strip directly
// above Antigravity's main chat input box ([data-testid="agent-input-box"]).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createDinoGame } from './dino_game.mjs';
import { loopbackFetch } from './loopback_fetch.mjs';

const INSTANCE_TS = Date.now();
const TICK_MS = 1000;

const DEFAULT_PORT_FILE =
  process.platform === 'darwin'
    ? join(homedir(), 'Library', 'Application Support', 'Antigravity', 'DevToolsActivePort')
    : process.platform === 'win32'
      ? join(process.env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'Antigravity', 'DevToolsActivePort')
      : join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'Antigravity', 'DevToolsActivePort');

const STRIP_CSS = `
:host {
  all: initial;
  position: absolute;
  z-index: 20;
  display: block;
  box-sizing: border-box;
  pointer-events: none;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
.bar {
  position: relative;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  background: transparent;
  border: none;
  box-shadow: none;
  overflow: visible;
  pointer-events: none;
  user-select: none;
  outline: none;
}
.bar.active {
  pointer-events: auto;
  cursor: pointer;
}
.hit-idle {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 38px;
  pointer-events: auto;
  cursor: pointer;
  z-index: 1;
}
.bar.active .hit-idle {
  display: none;
}
canvas {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  pointer-events: none;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
}
.bar.dark-sprites canvas {
  filter: drop-shadow(0 1px 2px rgba(255, 255, 255, 0.45));
}
.pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
  transition: opacity 120ms ease, transform 120ms ease;
}
.pill:hover {
  color: #ffffff;
  transform: translateY(-1px);
}
.pill svg {
  width: 13px;
  height: 13px;
  fill: #ffffff;
}
.pill.dark-sprites {
  color: rgba(17, 17, 17, 0.9);
  filter: drop-shadow(0 1px 2px rgba(255, 255, 255, 0.7));
}
.pill.dark-sprites svg {
  fill: #111111;
}
`;

function buildPageBundle(owner) {
  const engineFn = createDinoGame.toString();
  const body = `(() => {
  const OWNER = ${Number(owner)};
  const CSS_TEXT = ${JSON.stringify(STRIP_CSS)};
  const NON_MAIN = '[data-side-panel-composer], [data-testid="side-question-tab-content"], [data-testid="subagent-tab-composer"], [data-testid="voice-dock-composer"]';
  const STORAGE_KEY = 'agy_dino_runner_hi_v1';
  const prev = globalThis.__agyDinoRunner;
  if (prev && prev.owner > OWNER) return 'superseded';
  try { prev?.dispose?.(); } catch {}

  ${engineFn}

  const ICON_DINO_MINI = '<svg viewBox="0 0 20 22" shape-rendering="crispEdges"><path d="M10 0h9v1h1v5h-5v1h3v1h-5v2h2v3h-1v-2h-1v5h-2v2H9v3h2v1H8v-4H6v3h2v1H5v-4H3v-2H1v-4H0v-4h2v2h2v-1h2V9h1V8h2V1h1V0zm2 2v1h1V2h-1z" fill-rule="evenodd"/></svg>';

  let config = {
    enabled: true,
    collapsed: false,
    muted: false,
    color: 'white',
    size: 100,
    highScore: 0,
  };
  try {
    const saved = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (Number.isFinite(saved) && saved > 0) config.highScore = saved;
  } catch {}

  let host = null;
  let container = null;
  let currentBox = null;
  let restoreContainerPos = null;
  let restoreBoxMarginTop = null;
  let baseMarginTopPx = 0;
  let resizeObserver = null;
  let mutationObserver = null;
  let game = null;
  let barEl = null;
  let soundBtn = null;
  let renderedMode = '';
  let gameFocused = false;
  let winterActive = false;
  let disposed = false;
  let patchRev = 0;
  let pendingPatch = null;
  let lastPlaceRaf = 0;

  function queuePatch(partial) {
    pendingPatch = { ...(pendingPatch || {}), ...partial };
    patchRev++;
  }

  function getDeepActiveElement() {
    let el = document.activeElement;
    while (el && el.shadowRoot && el.shadowRoot.activeElement) {
      if (el === host) return null;
      el = el.shadowRoot.activeElement;
    }
    return el;
  }

  function isTypingActive() {
    const el = getDeepActiveElement();
    if (!el || el === document.body || el === document.documentElement) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    if (el.getAttribute?.('role') === 'textbox') return true;
    return false;
  }

  function setGameFocused(next) {
    gameFocused = Boolean(next);
    barEl?.classList.toggle('focused', gameFocused);
    if (!gameFocused) game?.setDuck(false);
  }

  function blurTypingInputOnce() {
    if (!isTypingActive()) return;
    try { getDeepActiveElement()?.blur?.(); } catch {}
  }

  function isGameFocused() {
    return gameFocused && !isTypingActive();
  }

  function findMainInputBox() {
    const candidates = [];
    for (const box of document.querySelectorAll('[data-testid="agent-input-box"]')) {
      if (box.closest(NON_MAIN)) continue;
      if (typeof box.checkVisibility === 'function' && !box.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const r = box.getBoundingClientRect();
      if (r.width < 140 || r.height < 18) continue;
      if (Math.min(r.bottom, innerHeight) <= Math.max(r.top, 0)) continue;
      const pane = box.closest('[data-pane-id]');
      const focused = !(pane && pane.hasAttribute('data-pane-unfocused'));
      candidates.push({ box, focused });
    }
    return (candidates.find(c => c.focused) || candidates[0])?.box || null;
  }

  function restoreBoxSpacing() {
    if (currentBox && restoreBoxMarginTop !== null) {
      currentBox.style.marginTop = restoreBoxMarginTop;
    }
    restoreBoxMarginTop = null;
    baseMarginTopPx = 0;
  }

  function unmount() {
    if (lastPlaceRaf) { cancelAnimationFrame(lastPlaceRaf); lastPlaceRaf = 0; }
    try { game?.dispose(); } catch {}
    game = null;
    barEl = null;
    soundBtn = null;
    renderedMode = '';
    try { resizeObserver?.disconnect(); } catch {}
    resizeObserver = null;
    restoreBoxSpacing();
    try { host?.remove(); } catch {}
    host = null;
    if (container && restoreContainerPos !== null) {
      container.style.position = restoreContainerPos;
    }
    container = null;
    restoreContainerPos = null;
    currentBox = null;
  }

  function detectWinterSnow(box, boxRect) {
    if (!box || !boxRect) return { active: false, liftPx: 0 };
    const ridge = box.querySelector('[data-testid="holiday-snow-ridge-hit"]');
    if (ridge) {
      const visible = typeof ridge.checkVisibility !== 'function' || ridge.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const rr = ridge.getBoundingClientRect();
      if (visible && rr.width > 40 && rr.height > 0) {
        const lift = Math.max(0, Math.min(28, Math.round(boxRect.top - rr.top) - 1));
        return { active: true, liftPx: lift };
      }
    }
    return { active: false, liftPx: 0 };
  }

  function place() {
    if (disposed || !host || !host.isConnected || !currentBox || !currentBox.isConnected || !container) return;
    if (restoreBoxMarginTop !== null) restoreBoxSpacing();
    const sizeRatio = Math.max(0.6, Math.min(1.8, (Number(config.size) || 100) / 100));
    const h = Math.round(78 * sizeRatio);
    const area = container.getBoundingClientRect();
    const boxRect = currentBox.getBoundingClientRect();
    const winter = detectWinterSnow(currentBox, boxRect);
    if (winter.active !== winterActive) {
      winterActive = winter.active;
      game?.setWinterMode(winterActive);
    }

    if (config.collapsed) {
      host.style.width = 'auto';
      host.style.height = '22px';
      host.style.left = Math.round(boxRect.left - area.left + 14 + container.scrollLeft) + 'px';
      host.style.top = Math.round(boxRect.top - area.top - 22 - winter.liftPx + container.scrollTop) + 'px';
      return;
    }

    const hitIdle = host.shadowRoot?.querySelector('.hit-idle');
    if (hitIdle) hitIdle.style.height = Math.round(36 * sizeRatio) + 'px';

    // Flush right on top of the input box's upper border (or lifted onto the winter snow ridge)
    const insetX = Math.min(16, Math.max(0, Math.floor((boxRect.width - 180) / 2)));
    host.style.left = Math.round(boxRect.left - area.left + insetX + container.scrollLeft) + 'px';
    host.style.width = Math.max(180, Math.round(boxRect.width - insetX * 2)) + 'px';
    host.style.height = h + 'px';
    host.style.top = Math.round(boxRect.top - area.top - h + 1 - winter.liftPx + container.scrollTop) + 'px';
    game?.resize();
  }

  function schedulePlace() {
    if (lastPlaceRaf) return;
    lastPlaceRaf = requestAnimationFrame(() => {
      lastPlaceRaf = 0;
      place();
    });
  }

  function renderUI() {
    if (!host?.shadowRoot) return;
    const mode = config.collapsed ? 'collapsed' : 'expanded';
    if (renderedMode === mode) {
      const darkSprites = config.color === 'black';
      if (barEl) barEl.classList.toggle('dark-sprites', darkSprites);
      const pill = host.shadowRoot.querySelector('.pill');
      if (pill) pill.classList.toggle('dark-sprites', darkSprites);
      if (game) {
        game.setMuted(config.muted);
        game.setColor(config.color);
        game.setHighScore(config.highScore);
      }
      return;
    }

    try { game?.dispose(); } catch {}
    game = null;
    barEl = null;
    renderedMode = mode;

    if (config.collapsed) {
      host.shadowRoot.innerHTML = \`<style>\${CSS_TEXT}</style><button class="pill\${config.color === 'black' ? ' dark-sprites' : ''}" type="button" title="展开小恐龙跑酷">\${ICON_DINO_MINI}<span>小恐龙</span></button>\`;
      const pill = host.shadowRoot.querySelector('.pill');
      for (const ev of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) {
        pill.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); });
      }
      pill.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        config.collapsed = false;
        queuePatch({ collapsed: false });
        renderUI();
        place();
      });
      return;
    }

    host.shadowRoot.innerHTML = \`
      <style>\${CSS_TEXT}</style>
      <div class="bar\${config.color === 'black' ? ' dark-sprites' : ''}" role="application" aria-label="Dino Runner Game">
        <canvas></canvas>
        <div class="hit-idle"></div>
      </div>
    \`;

    barEl = host.shadowRoot.querySelector('.bar');
    const canvas = host.shadowRoot.querySelector('canvas');

    const stopBubble = e => {
      e.preventDefault();
      e.stopPropagation();
    };
    for (const ev of ['mousedown', 'mouseup', 'click', 'contextmenu']) {
      barEl.addEventListener(ev, stopBubble);
    }

    barEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      blurTypingInputOnce();
      setGameFocused(true);
      if (e.button === 2) {
        game?.setDuck(true);
      } else if (e.button === 0) {
        game?.jump();
      }
    });
    barEl.addEventListener('pointerup', e => {
      e.stopPropagation();
      if (e.button === 2) game?.setDuck(false);
      else if (e.button === 0) game?.releaseJump();
    });

    game = createDinoGame(canvas, {
      useEdgeAsGround: true,
      color: config.color,
      winterMode: winterActive,
      muted: config.muted,
      highScore: config.highScore,
      scoreRightInset: 6,
      onStateChange(st) {
        barEl?.classList.toggle('active', st !== 'idle');
      },
      onHighScore(hi) {
        if (hi > config.highScore) {
          config.highScore = hi;
          try { localStorage.setItem(STORAGE_KEY, String(hi)); } catch {}
          queuePatch({ highScore: hi });
        }
      },
    });
  }

  function onKeyDown(e) {
    if (disposed || !config.enabled || config.collapsed || !game || !host?.isConnected) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const focused = isGameFocused();
    if (!focused && isTypingActive()) return;

    if (e.code === 'Escape' && focused) {
      e.preventDefault();
      setGameFocused(false);
      return;
    }

    const isJumpKey = e.code === 'Space' || e.code === 'ArrowUp' || (focused && e.code === 'KeyW');
    const isDuckKey = e.code === 'ArrowDown' || (focused && e.code === 'KeyS');

    if (isJumpKey) {
      if (!focused && game.getStatus() === 'idle' && e.code !== 'Space') return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) {
        if (!focused) setGameFocused(true);
        game.jump();
      }
    } else if (isDuckKey) {
      if (!focused && game.getStatus() !== 'running') return;
      e.preventDefault();
      e.stopPropagation();
      game.setDuck(true);
    }
  }

  function onKeyUp(e) {
    if (disposed || !game) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      game.releaseJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      game.setDuck(false);
    }
  }

  function onOutsidePointerDown(e) {
    if (disposed || !gameFocused) return;
    if (!host || !e.composedPath().includes(host)) {
      setGameFocused(false);
    }
  }

  function onGlobalPointerUp(e) {
    if (disposed || !game) return;
    if (e.button === 2) game.setDuck(false);
    else if (e.button === 0) game.releaseJump();
  }

  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('pointerdown', onOutsidePointerDown, true);
  window.addEventListener('pointerup', onGlobalPointerUp, true);
  window.addEventListener('resize', schedulePlace);

  function sync() {
    if (disposed) return false;
    if (!config.enabled) {
      unmount();
      return false;
    }
    const box = findMainInputBox();
    if (!box) {
      unmount();
      return false;
    }
    const dropScope = box.closest('[data-media-drop-scope]');
    const ownerEl = box.closest('[data-testid="conversation-view"]') || box.closest('[data-pane-id]') || dropScope?.parentElement || document.body;
    if (!ownerEl) {
      unmount();
      return false;
    }

    if (container !== ownerEl || currentBox !== box || !host?.isConnected) {
      unmount();
      container = ownerEl;
      currentBox = box;
      if (getComputedStyle(container).position === 'static') {
        restoreContainerPos = container.style.position;
        container.style.position = 'relative';
      }
      host = document.createElement('div');
      host.id = 'agy-dino-runner-host';
      host.setAttribute('data-agy-dino-runner', '');
      host.attachShadow({ mode: 'open' });
      container.appendChild(host);

      resizeObserver = new ResizeObserver(schedulePlace);
      resizeObserver.observe(container);
      resizeObserver.observe(currentBox);
    }

    renderUI();
    place();
    return true;
  }

  mutationObserver = new MutationObserver(() => {
    if (!disposed && config.enabled) {
      if (!currentBox?.isConnected || !host?.isConnected) sync();
      else schedulePlace();
    }
  });
  mutationObserver.observe(document.body, { childList: true, subtree: true });

  sync();

  const api = {
    owner: OWNER,
    hash: '',
    applyConfig(next, callerOwner) {
      if (callerOwner < OWNER) return 'superseded';
      if (next && typeof next === 'object') {
        if (typeof next.enabled === 'boolean') config.enabled = next.enabled;
        if (typeof next.collapsed === 'boolean') config.collapsed = next.collapsed;
        if (typeof next.muted === 'boolean') config.muted = next.muted;
        if (next.color === 'black' || next.color === 'white') config.color = next.color;
        if (Number.isFinite(Number(next.size))) config.size = Math.max(60, Math.min(180, Math.round(Number(next.size))));
        if (Number.isFinite(Number(next.highScore))) {
          if (next.resetHighScore) {
            config.highScore = Number(next.highScore);
            try { localStorage.setItem(STORAGE_KEY, String(config.highScore)); } catch {}
            game?.setHighScore(config.highScore, true);
          } else if (Number(next.highScore) > config.highScore) {
            config.highScore = Number(next.highScore);
            try { localStorage.setItem(STORAGE_KEY, String(config.highScore)); } catch {}
            game?.setHighScore(config.highScore, false);
          }
        }
      }
      sync();
      return true;
    },
    readState(callerOwner) {
      if (callerOwner < OWNER) return 'superseded';
      sync();
      return {
        owner: OWNER,
        hash: api.hash,
        mounted: Boolean(host?.isConnected && currentBox?.isConnected),
        highScore: config.highScore,
        patch: pendingPatch,
        rev: patchRev,
      };
    },
    ackPatch(callerOwner, rev) {
      if (callerOwner < OWNER) return 'superseded';
      if (rev === patchRev) pendingPatch = null;
      return true;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('pointerdown', onOutsidePointerDown, true);
      window.removeEventListener('pointerup', onGlobalPointerUp, true);
      window.removeEventListener('resize', schedulePlace);
      try { mutationObserver?.disconnect(); } catch {}
      mutationObserver = null;
      unmount();
      if (globalThis.__agyDinoRunner === api) delete globalThis.__agyDinoRunner;
    },
  };

  globalThis.__agyDinoRunner = api;
  return true;
})();`;

  const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
  const code = body.replace("hash: '',", `hash: ${JSON.stringify(hash)},`);
  return { code, hash };
}

function resolveComposerOrigin(env = process.env) {
  const address = env.ANTIGRAVITY_LS_ADDRESS || '';
  const match = /^(127\.0\.0\.1|localhost):([1-9]\d{0,4})$/.exec(address);
  if (!match) return null;
  const port = Number(match[2]);
  const roots = ['antigravity', 'antigravity-ide'].map(p => join(homedir(), '.gemini', p));
  for (const root of roots) {
    try {
      const hub = JSON.parse(readFileSync(join(root, 'daemon', `hub_${port}.json`), 'utf8'));
      if (hub?.httpPort === port && Number.isInteger(hub.httpsPort)) {
        return new URL(`https://127.0.0.1:${hub.httpsPort}`).origin;
      }
    } catch {}
  }
  return null;
}

export function startDinoInjector({ getConfig, onPatch, onStatus, portFile = DEFAULT_PORT_FILE }) {
  const owner = INSTANCE_TS;
  const bundle = buildPageBundle(owner);
  const sockets = new Map();
  let stopped = false;
  let busy = false;
  let cachedTargets = [];
  let lastTargetsAt = 0;
  let lastStatus = 'starting';
  let lastLog = '';

  const logOnce = msg => {
    if (msg !== lastLog) {
      lastLog = msg;
      console.log('[dino-runner]', msg);
    }
  };

  const setStatus = next => {
    if (next !== lastStatus) {
      lastStatus = next;
      onStatus?.(next);
    }
  };

  const retire = (entry, id) => {
    if (entry.closed) return;
    entry.closed = true;
    for (const cb of entry.pending.values()) cb(undefined);
    entry.pending.clear();
    try { entry.ws.close(); } catch {}
    if (sockets.get(id) === entry) sockets.delete(id);
  };

  const command = (entry, method, params) => new Promise(resolve => {
    if (entry.ws.readyState !== 1) return resolve(undefined);
    const id = entry.nextId++;
    const timer = setTimeout(() => { entry.pending.delete(id); resolve(undefined); }, 3000);
    entry.pending.set(id, msg => { clearTimeout(timer); resolve(msg?.result); });
    try { entry.ws.send(JSON.stringify({ id, method, params })); }
    catch { clearTimeout(timer); entry.pending.delete(id); resolve(undefined); }
  });

  const evaluate = async (entry, ctxId, expression) => {
    if (!ctxId || ctxId !== entry.context) return undefined;
    const res = await command(entry, 'Runtime.evaluate', {
      uniqueContextId: ctxId,
      expression,
      returnByValue: true,
    });
    return res?.result?.value;
  };

  const connect = async target => {
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    const entry = {
      ws,
      pending: new Map(),
      nextId: 1,
      context: null,
      frameId: null,
      lastConfigSig: '',
      origin: new URL(target.url).origin,
      closed: false,
    };
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { retire(entry, target.id); reject(new Error('ws timeout')); }, 3000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = () => { clearTimeout(timer); retire(entry, target.id); reject(new Error('ws error')); };
    });
    if (stopped) { retire(entry, target.id); throw new Error('stopped'); }

    ws.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.method === 'Runtime.executionContextCreated') {
          const ctx = msg.params.context;
          if (ctx.auxData?.isDefault && ctx.auxData.frameId === entry.frameId) {
            entry.context = ctx.origin === entry.origin ? ctx.uniqueId : null;
            entry.lastConfigSig = '';
          }
        } else if (
          msg.method === 'Runtime.executionContextsCleared' ||
          (msg.method === 'Runtime.executionContextDestroyed' && msg.params.executionContextUniqueId === entry.context)
        ) {
          entry.context = null;
        }
        const cb = entry.pending.get(msg.id);
        if (cb) { entry.pending.delete(msg.id); cb(msg); }
      } catch {}
    };
    ws.onerror = ws.onclose = () => retire(entry, target.id);
    sockets.set(target.id, entry);

    const tree = await command(entry, 'Page.getFrameTree', {});
    entry.frameId = tree?.frameTree?.frame?.id || null;
    if (!entry.frameId || !await command(entry, 'Runtime.enable', {})) {
      retire(entry, target.id);
      throw new Error('Runtime.enable failed');
    }
    return entry;
  };

  const discoverTargets = async () => {
    if (lastTargetsAt && Date.now() - lastTargetsAt < 3500) return cachedTargets;
    let port;
    try {
      port = readFileSync(portFile, 'utf8').split(/\r?\n/)[0].trim();
    } catch {
      setStatus('no-cdp-port');
      logOnce('DevToolsActivePort not found; input-box injection paused (side pane still works)');
      return [];
    }
    if (!/^\d{1,5}$/.test(port)) {
      setStatus('no-cdp-port');
      return [];
    }
    try {
      const res = await loopbackFetch(`http://127.0.0.1:${port}/json/list`, {
        signal: AbortSignal.timeout(3000),
        redirect: 'error',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = await res.json();
      const expectedOrigin = resolveComposerOrigin();
      const wsOrigin = `ws://127.0.0.1:${Number(port)}`;
      cachedTargets = list.filter(t => {
        if (t?.type !== 'page' || !t.id || !t.url || !t.webSocketDebuggerUrl) return false;
        let urlObj, wsObj;
        try { urlObj = new URL(t.url); wsObj = new URL(t.webSocketDebuggerUrl); } catch { return false; }
        if (wsObj.origin !== wsOrigin || wsObj.pathname !== `/devtools/page/${t.id}`) return false;
        if (expectedOrigin) return urlObj.origin === expectedOrigin;
        return urlObj.hostname === '127.0.0.1' || urlObj.hostname === 'localhost';
      });
      lastTargetsAt = Date.now();
      const activeIds = new Set(cachedTargets.map(t => t.id));
      for (const [id, entry] of sockets) {
        if (!activeIds.has(id)) retire(entry, id);
      }
      return cachedTargets;
    } catch (err) {
      setStatus('cdp-unreachable');
      logOnce(`CDP unreachable: ${err.message}`);
      return [];
    }
  };

  const stop = async () => {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    await Promise.all([...sockets].map(async ([id, entry]) => {
      try {
        await evaluate(entry, entry.context, `globalThis.__agyDinoRunner?.owner===${owner}&&globalThis.__agyDinoRunner.dispose()`);
      } finally {
        retire(entry, id);
      }
    }));
  };

  const tick = async () => {
    if (busy || stopped) return;
    busy = true;
    try {
      const targets = await discoverTargets();
      if (!targets.length) return;
      let anyMounted = false;
      for (const target of targets) {
        if (stopped) break;
        try {
          const entry = sockets.get(target.id) || await connect(target);
          if (!entry.context) continue;
          const ctx = entry.context;
          let state = await evaluate(entry, ctx, `globalThis.__agyDinoRunner?.readState(${owner})??null`);
          if (state === 'superseded') { await stop(); return; }
          if (state?.owner !== owner || state?.hash !== bundle.hash) {
            const installed = await evaluate(entry, ctx, bundle.code);
            if (installed === 'superseded') { await stop(); return; }
            if (!installed) continue;
            entry.lastConfigSig = '';
            state = await evaluate(entry, ctx, `globalThis.__agyDinoRunner?.readState(${owner})??null`);
          }
          if (state === 'superseded') { await stop(); return; }
          if (state?.patch && typeof state.patch === 'object') {
            onPatch?.(state.patch);
            await evaluate(entry, ctx, `globalThis.__agyDinoRunner?.ackPatch(${owner},${Number(state.rev) || 0})??false`);
          }
          const cfg = getConfig();
          const cfgSig = JSON.stringify(cfg);
          if (cfgSig !== entry.lastConfigSig) {
            const ok = await evaluate(entry, ctx, `globalThis.__agyDinoRunner?.applyConfig(${cfgSig},${owner})??false`);
            if (ok === 'superseded') { await stop(); return; }
            if (ok) entry.lastConfigSig = cfgSig;
          }
          if (state?.mounted) anyMounted = true;
        } catch (err) {
          const entry = sockets.get(target.id);
          if (entry) retire(entry, target.id);
          logOnce(`page error: ${err.message}`);
        }
      }
      if (!stopped) {
        setStatus(anyMounted ? 'mounted' : getConfig().enabled ? 'waiting-anchor' : 'disabled');
      }
    } finally {
      busy = false;
    }
  };

  const timer = setInterval(tick, TICK_MS);
  tick();

  return {
    tick,
    stop,
    status: () => lastStatus,
  };
}
