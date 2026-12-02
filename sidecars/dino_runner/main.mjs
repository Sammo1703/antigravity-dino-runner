// Dino Runner sidecar entry:
// 1. Persists settings & high score offline on disk.
// 2. Injects the offline White Chrome Dino Runner strip above the main input box via local CDP.
// 3. Serves the official Antigravity Aux Pane web UI via sidecar_sdk.
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startDinoInjector } from './injector.mjs';
import { buildSidecarHtml } from './sidecar_ui.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const DATA_DIR = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR
  ? process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR
  : join(homedir(), '.gemini', 'config', 'dino-runner');
const STATE_FILE = join(DATA_DIR, 'state.json');

const DEFAULTS = {
  enabled: true,
  collapsed: false,
  muted: false,
  color: 'white',
  size: 100,
  highScore: 0,
};

let config = loadConfig();

function loadConfig() {
  try {
    const raw = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    return {
      enabled: typeof raw.enabled === 'boolean' ? raw.enabled : DEFAULTS.enabled,
      collapsed: typeof raw.collapsed === 'boolean' ? raw.collapsed : DEFAULTS.collapsed,
      muted: typeof raw.muted === 'boolean' ? raw.muted : DEFAULTS.muted,
      color: raw.color === 'black' ? 'black' : 'white',
      size: Number.isFinite(Number(raw.size)) ? Math.max(60, Math.min(180, Math.round(Number(raw.size)))) : DEFAULTS.size,
      highScore: Number.isFinite(Number(raw.highScore)) ? Math.max(0, Math.floor(Number(raw.highScore))) : 0,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveConfig() {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(STATE_FILE, JSON.stringify(config, null, 2) + '\n', 'utf8');
  } catch (err) {
    console.error('[dino-runner] failed to save state:', err.message);
  }
}

function updateConfig(patch, { forceResetHighScore = false } = {}) {
  if (!patch || typeof patch !== 'object') return config;
  if (typeof patch.enabled === 'boolean') config.enabled = patch.enabled;
  if (typeof patch.collapsed === 'boolean') config.collapsed = patch.collapsed;
  if (typeof patch.muted === 'boolean') config.muted = patch.muted;
  if (patch.color === 'black' || patch.color === 'white') config.color = patch.color;
  if (Number.isFinite(Number(patch.size))) {
    config.size = Math.max(60, Math.min(180, Math.round(Number(patch.size))));
  }
  if (forceResetHighScore) {
    config.highScore = 0;
  } else if (Number.isFinite(Number(patch.highScore))) {
    const hi = Math.max(0, Math.floor(Number(patch.highScore)));
    if (hi > config.highScore) config.highScore = hi;
  }
  saveConfig();
  return config;
}

let resetFlag = false;
const injector = startDinoInjector({
  getConfig: () => ({ ...config, ...(resetFlag ? { resetHighScore: true } : {}) }),
  onPatch: patch => {
    resetFlag = false;
    updateConfig(patch);
  },
  onStatus: st => console.log('[dino-runner] status:', st),
});

async function startWebPanel() {
  if (!process.env.ANTIGRAVITY_SIDECAR_WEB_PORT) return;
  try {
    const { SidecarApp } = await import('sidecar_sdk');
    const html = buildSidecarHtml();
    const app = new SidecarApp();
    app.page('/', () => html);
    app.api('/api/state', () => ({ config, cdpStatus: injector.status() }), 'GET');
    app.api('/api/settings', data => {
      resetFlag = false;
      updateConfig(data);
      injector.tick();
      return { config, cdpStatus: injector.status() };
    }, 'POST');
    app.api('/api/reset-score', () => {
      resetFlag = true;
      updateConfig({}, { forceResetHighScore: true });
      injector.tick();
      return { config, cdpStatus: injector.status() };
    }, 'POST');
    await app.run();
  } catch (err) {
    console.error('[dino-runner] sidecar web UI failed:', err.message);
  }
}

// Watch own files so updates cleanly restart the sidecar via restart_policy: always
const WATCHED = ['main.mjs', 'injector.mjs', 'dino_game.mjs', 'sidecar_ui.mjs'];
const initialMtimes = new Map(WATCHED.map(f => [f, statSync(join(__dirname, f), { throwIfNoEntry: false })?.mtimeMs || 0]));
let stopping = false;

async function shutdown(reason) {
  if (stopping) return;
  stopping = true;
  clearInterval(watchTimer);
  console.log('[dino-runner] stopping:', reason);
  try { await injector.stop(); }
  finally { process.exit(0); }
}

const watchTimer = setInterval(() => {
  for (const f of WATCHED) {
    const mtime = statSync(join(__dirname, f), { throwIfNoEntry: false })?.mtimeMs || 0;
    if (mtime !== initialMtimes.get(f)) {
      void shutdown(`file changed: ${f}`);
      return;
    }
  }
}, 2000);
watchTimer.unref();

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.once(sig, () => void shutdown(sig));
}

await startWebPanel();
