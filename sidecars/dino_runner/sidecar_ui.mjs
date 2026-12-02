// Aux Pane HTML UI for Dino Runner: 100% offline playable view + settings panel.
import { createDinoGame } from './dino_game.mjs';

export function buildSidecarHtml() {
  const engineSource = createDinoGame.toString();
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Dino Runner</title>
<style>
  :root {
    color-scheme: dark;
    --bg: #111216;
    --card: #181a20;
    --border: rgba(255, 255, 255, 0.12);
    --fg: #f4f4f5;
    --muted: #a1a1aa;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 16px;
    background: var(--bg);
    color: var(--fg);
    font: 13px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    user-select: none;
  }
  .wrap {
    max-width: 560px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
  }
  .status {
    font-size: 11px;
    padding: 3px 9px;
    border-radius: 999px;
    border: 1px solid var(--border);
    color: var(--muted);
    background: rgba(255,255,255,0.04);
  }
  .status.ok {
    color: #ffffff;
    border-color: rgba(255,255,255,0.28);
    background: rgba(255,255,255,0.10);
  }
  .stage {
    position: relative;
    width: 100%;
    height: 150px;
    border-radius: 14px;
    background: #0d0e12;
    border: 1px solid rgba(255,255,255,0.16);
    overflow: hidden;
    cursor: pointer;
    outline: none;
    transition: background 150ms ease, border-color 150ms ease;
  }
  .stage.light-stage {
    background: #f4f4f5;
    border-color: rgba(0,0,0,0.14);
  }
  .range-wrap {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }
  .range-wrap input[type="range"] {
    width: 118px;
    accent-color: #ffffff;
    cursor: pointer;
  }
  .range-val {
    min-width: 38px;
    text-align: right;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: #ffffff;
  }
  .stage:focus-visible,
  .stage.focused {
    border-color: rgba(255,255,255,0.45);
    box-shadow: 0 0 0 1px rgba(255,255,255,0.22);
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    image-rendering: pixelated;
  }
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 11px;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .label {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .label strong { font-size: 13px; font-weight: 500; color: #fff; }
  .label span { font-size: 11px; color: var(--muted); }
  .toggle {
    appearance: none;
    width: 36px;
    height: 20px;
    border-radius: 999px;
    background: rgba(255,255,255,0.16);
    position: relative;
    cursor: pointer;
    transition: background 140ms ease;
    flex-shrink: 0;
  }
  .toggle::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 999px;
    background: #181a20;
    transition: transform 140ms ease;
  }
  .toggle:checked { background: #ffffff; }
  .toggle:checked::after { transform: translateX(16px); }
  .seg {
    display: inline-flex;
    background: rgba(255,255,255,0.06);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 2px;
    gap: 2px;
  }
  .seg button {
    appearance: none;
    border: none;
    background: transparent;
    color: var(--muted);
    font-size: 11px;
    padding: 4px 9px;
    border-radius: 6px;
    cursor: pointer;
  }
  .seg button.active {
    background: #ffffff;
    color: #111216;
    font-weight: 600;
  }
  .btn-outline {
    appearance: none;
    border: 1px solid var(--border);
    background: rgba(255,255,255,0.05);
    color: #fff;
    font-size: 12px;
    padding: 5px 11px;
    border-radius: 8px;
    cursor: pointer;
  }
  .btn-outline:hover { background: rgba(255,255,255,0.12); }
  .hint {
    font-size: 11px;
    color: var(--muted);
    line-height: 1.6;
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <div class="title">🦖 Dino Runner · 离线版</div>
      <div id="status" class="status">检测中…</div>
    </div>

    <div id="stage" class="stage" tabindex="0" role="application" aria-label="Dino Runner">
      <canvas id="canvas"></canvas>
    </div>

    <div class="card">
      <div class="row">
        <div class="label">
          <strong>在输入框上方显示</strong>
          <span>直接挂载到主聊天输入框上方，等待回复时随时开玩</span>
        </div>
        <input id="enabled" type="checkbox" class="toggle" />
      </div>

      <div class="row">
        <div class="label">
          <strong>折叠为小胶囊</strong>
          <span>收起后仅在输入框左上角保留一个小恐龙按钮</span>
        </div>
        <input id="collapsed" type="checkbox" class="toggle" />
      </div>

      <div class="row">
        <div class="label">
          <strong>静音</strong>
          <span>关闭离线 8-bit 跳跃和得分音效</span>
        </div>
        <input id="muted" type="checkbox" class="toggle" />
      </div>

      <div class="row">
        <div class="label">
          <strong>恐龙与障碍物颜色</strong>
          <span>手动切换纯白或纯黑，适配深色/浅色主题</span>
        </div>
        <div class="seg" id="colorSeg">
          <button type="button" data-c="white">白色</button>
          <button type="button" data-c="black">黑色</button>
        </div>
      </div>

      <div class="row">
        <div class="label">
          <strong>恐龙与障碍物大小</strong>
          <span>无级调节小恐龙与障碍物的整体缩放比例</span>
        </div>
        <div class="range-wrap">
          <input id="sizeRange" type="range" min="60" max="180" step="5" value="100" />
          <span id="sizeVal" class="range-val">100%</span>
        </div>
      </div>

      <div class="row">
        <div class="label">
          <strong>历史最高分：<span id="hiText">00000</span></strong>
          <span>本地离线持久化保存</span>
        </div>
        <button id="resetHi" type="button" class="btn-outline">重置最高分</button>
      </div>
    </div>

    <div class="hint">
      操作方式：<strong>左键 / Space / ↑ / W</strong> 跳跃，<strong>右键 / ↓ / S</strong> 下蹲或快速下落。焦点在聊天输入框内打字时不会拦截按键。
    </div>
  </div>

<script>
${engineSource}

const tokenMeta = document.querySelector('meta[name="sidecar-token"]')?.content || '';
async function api(path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (tokenMeta) headers['X-Sidecar-Token'] = tokenMeta;
  const res = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

const stage = document.getElementById('stage');
const canvas = document.getElementById('canvas');
const statusEl = document.getElementById('status');
const enabledEl = document.getElementById('enabled');
const collapsedEl = document.getElementById('collapsed');
const mutedEl = document.getElementById('muted');
const colorSeg = document.getElementById('colorSeg');
const sizeRange = document.getElementById('sizeRange');
const sizeVal = document.getElementById('sizeVal');
const hiText = document.getElementById('hiText');
const resetHiBtn = document.getElementById('resetHi');

let currentState = { enabled: true, collapsed: false, muted: false, color: 'white', size: 100, highScore: 0 };
let draggingSize = false;

const game = createDinoGame(canvas, {
  muted: false,
  highScore: 0,
  scoreRightInset: 10,
  idleHint: '左键/Space 跳 · 右键/↓ 蹲',
  onHighScore(hi) {
    hiText.textContent = String(hi).padStart(5, '0');
    api('/api/settings', { highScore: hi }).catch(() => {});
  },
});

stage.addEventListener('focus', () => stage.classList.add('focused'));
stage.addEventListener('blur', () => { stage.classList.remove('focused'); game.setDuck(false); });
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('pointerdown', e => {
  e.preventDefault();
  stage.focus();
  if (e.button === 2) game.setDuck(true);
  else if (e.button === 0) game.jump();
});
window.addEventListener('pointerup', e => {
  if (e.button === 2) game.setDuck(false);
  else if (e.button === 0) game.releaseJump();
});

window.addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (!e.repeat) game.jump();
  } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
    e.preventDefault();
    game.setDuck(true);
  }
});
window.addEventListener('keyup', e => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') game.releaseJump();
  else if (e.code === 'ArrowDown' || e.code === 'KeyS') game.setDuck(false);
});

const STATUS_LABELS = {
  mounted: '已挂载到输入框上方',
  'waiting-anchor': '等待对话输入框',
  disabled: '输入框条已关闭',
  'no-cdp-port': '仅侧边栏可用（未开启 CDP）',
  'cdp-unreachable': 'CDP 连接重试中',
  starting: '正在连接…',
};

function renderState(data) {
  currentState = data.config || currentState;
  const color = currentState.color === 'black' ? 'black' : 'white';
  const size = Math.max(60, Math.min(180, Number(currentState.size) || 100));
  enabledEl.checked = Boolean(currentState.enabled);
  collapsedEl.checked = Boolean(currentState.collapsed);
  mutedEl.checked = Boolean(currentState.muted);
  hiText.textContent = String(currentState.highScore || 0).padStart(5, '0');
  stage.classList.toggle('light-stage', color === 'black');
  game.setMuted(currentState.muted);
  game.setColor(color);
  game.setVisualScale(Math.min(1.25, Math.max(0.6, (size / 100) * 0.85)));
  game.setHighScore(currentState.highScore || 0);
  for (const btn of colorSeg.querySelectorAll('button')) {
    btn.classList.toggle('active', btn.dataset.c === color);
  }
  if (!draggingSize) {
    sizeRange.value = String(size);
    sizeVal.textContent = size + '%';
  }
  const st = data.cdpStatus || 'starting';
  statusEl.textContent = STATUS_LABELS[st] || st;
  statusEl.classList.toggle('ok', st === 'mounted');
}

async function patch(partial) {
  const data = await api('/api/settings', partial);
  renderState(data);
}

enabledEl.addEventListener('change', () => patch({ enabled: enabledEl.checked }));
collapsedEl.addEventListener('change', () => patch({ collapsed: collapsedEl.checked }));
mutedEl.addEventListener('change', () => patch({ muted: mutedEl.checked }));
colorSeg.addEventListener('click', e => {
  const btn = e.target.closest('button[data-c]');
  if (btn) patch({ color: btn.dataset.c });
});
let sizeDebounce = 0;
sizeRange.addEventListener('pointerdown', () => { draggingSize = true; });
sizeRange.addEventListener('input', () => {
  const size = Number(sizeRange.value);
  sizeVal.textContent = size + '%';
  game.setVisualScale(Math.min(1.25, Math.max(0.6, (size / 100) * 0.85)));
  clearTimeout(sizeDebounce);
  sizeDebounce = setTimeout(() => patch({ size }), 120);
});
sizeRange.addEventListener('change', () => {
  draggingSize = false;
  clearTimeout(sizeDebounce);
  patch({ size: Number(sizeRange.value) });
});
resetHiBtn.addEventListener('click', async () => {
  const data = await api('/api/reset-score', { reset: true });
  game.setHighScore(0, true);
  renderState(data);
});

async function refresh() {
  try {
    const data = await api('/api/state');
    renderState(data);
  } catch {}
}
refresh();
setInterval(refresh, 2500);
</script>
</body>
</html>`;
}
