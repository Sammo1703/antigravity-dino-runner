// Self-contained 100% offline White Chrome Dinosaur Runner engine.
// Designed to run identically in the injected Shadow DOM strip (serialized via
// Function.prototype.toString) and in the Sidecar Aux Pane web UI.

export function createDinoGame(canvas, options = {}) {
  const ctx = canvas.getContext('2d');
  const LOGICAL_H = 66;
  const edgeMode = Boolean(options.useEdgeAsGround);
  const GROUND_Y = edgeMode ? LOGICAL_H : 58;
  const DINO_X = 20;

  // Authentic pixel-art matrices ('#' = pure white pixel, '.' = transparent)
  const DINO_IDLE = [
    '..........########..',
    '.........##########.',
    '.........##.#######.',
    '.........##########.',
    '.........##########.',
    '.........##########.',
    '.........#####......',
    '.........########...',
    '.......######.......',
    '......#######.......',
    '#....#########......',
    '#...###########.....',
    '##..########..#.....',
    '###.########........',
    '############........',
    '.###########........',
    '..#########.........',
    '...#######..........',
    '....##..##..........',
    '....##..##..........',
    '....##..##..........',
    '....###.###.........',
  ];

  const DINO_RUN_1 = [
    '..........########..',
    '.........##########.',
    '.........##.#######.',
    '.........##########.',
    '.........##########.',
    '.........##########.',
    '.........#####......',
    '.........########...',
    '.......######.......',
    '......#######.......',
    '#....#########......',
    '#...###########.....',
    '##..########..#.....',
    '###.########........',
    '############........',
    '.###########........',
    '..#########.........',
    '...#######..........',
    '....##..##..........',
    '....##..###.........',
    '....##..............',
    '....###.............',
  ];

  const DINO_RUN_2 = [
    '..........########..',
    '.........##########.',
    '.........##.#######.',
    '.........##########.',
    '.........##########.',
    '.........##########.',
    '.........#####......',
    '.........########...',
    '.......######.......',
    '......#######.......',
    '#....#########......',
    '#...###########.....',
    '##..########..#.....',
    '###.########........',
    '############........',
    '.###########........',
    '..#########.........',
    '...#######..........',
    '....##..##..........',
    '....###.##..........',
    '........##..........',
    '........###.........',
  ];

  const DINO_DEAD = [
    '..........########..',
    '.........##########.',
    '.........#...######.',
    '.........#.#.######.',
    '.........#...######.',
    '.........##########.',
    '.........#####......',
    '.........########...',
    '.......######.......',
    '......#######.......',
    '#....#########......',
    '#...###########.....',
    '##..########..#.....',
    '###.########........',
    '############........',
    '.###########........',
    '..#########.........',
    '...#######..........',
    '....##..##..........',
    '....##..##..........',
    '....##..##..........',
    '....###.###.........',
  ];

  const DINO_DUCK_1 = [
    '................########..',
    '...............##########.',
    '#.............###.#######.',
    '##..#####################.',
    '#########################.',
    '.########################.',
    '..###################.....',
    '...#############..#.......',
    '....###########...........',
    '.....##....##.............',
    '.....##....###............',
    '.....##...................',
    '.....###..................',
  ];

  const DINO_DUCK_2 = [
    '................########..',
    '...............##########.',
    '#.............###.#######.',
    '##..#####################.',
    '#########################.',
    '.########################.',
    '..###################.....',
    '...#############..#.......',
    '....###########...........',
    '.....##....##.............',
    '.....###...##.............',
    '...........##.............',
    '...........###............',
  ];

  const CACTUS_SMALL = [
    '...##....',
    '...##....',
    '#..##....',
    '#..##..#.',
    '#..##..#.',
    '#..##..#.',
    '####...#.',
    '.####.##.',
    '...####..',
    '...##....',
    '...##....',
    '...##....',
    '...##....',
    '...##....',
    '...##....',
    '...##....',
  ];

  const CACTUS_TALL = [
    '....###....',
    '....###....',
    '....###....',
    '#...###....',
    '##..###...#',
    '##..###..##',
    '##..###..##',
    '##..###..##',
    '#####....##',
    '.#####..###',
    '....#######',
    '....#####..',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
  ];

  const PTERO_1 = [
    '......##............',
    '.....###............',
    '....#####...........',
    '...#######..........',
    '..###.#####.........',
    '###########.........',
    '.....##############.',
    '......############..',
    '.......#########....',
    '........######......',
    '.........###........',
    '....................',
  ];

  const PTERO_2 = [
    '....................',
    '....................',
    '....##..............',
    '...####.............',
    '..##.#####..........',
    '##################..',
    '.....###########....',
    '......########......',
    '.......#####........',
    '......#####.........',
    '.....####...........',
    '....###.............',
  ];

  const CLOUD_SPRITE = [
    '.......######.......',
    '.....##########.....',
    '...##############...',
    '.##################.',
    '####################',
  ];

  const REPLAY_ICON = [
    '....######....',
    '..##########..',
    '.###......###.',
    '.##........##.',
    '##..........##',
    '##............',
    '##......###...',
    '##.......###..',
    '.##......####.',
    '.###....#####.',
    '..##########..',
    '....######....',
  ];

  // Winter theme overlays: Style F winter hat + 1B coiled idle scarf + Style B unfurled running/ducking scarf + J4-C spring jump trail
  const WINTER_PAL = { R: '#ef4444', M: '#dc2626', D: '#b91c1c', H: '#fca5a5', W: '#fff1f2' };
  const HAT_STAND_BASE = [
    { x: 10, y: -1, w: 8, h: 1, c: 'W' },
    { x: 10, y: -2, w: 7, h: 1, c: 'R' },
    { x: 9, y: -3, w: 6, h: 1, c: 'R' },
    { x: 8, y: -3, w: 2, h: 1, c: 'M' },
  ];
  const HAT_STAND = [
    ...HAT_STAND_BASE,
    { x: 6, y: -2, w: 2, h: 2, c: 'W' },
  ];
  const HAT_DUCK = [
    { x: 16, y: -1, w: 8, h: 1, c: 'W' },
    { x: 17, y: -2, w: 6, h: 1, c: 'R' },
    { x: 16, y: -3, w: 5, h: 1, c: 'R' },
    { x: 15, y: -3, w: 2, h: 1, c: 'M' },
    { x: 13, y: -2, w: 2, h: 2, c: 'W' },
  ];
  // 1B: cozy chunky cowl with short breeze-flicked tail staying inside the dino's tail
  const SCARF_IDLE = [
    ...HAT_STAND,
    { x: 6, y: 8, w: 8, h: 1, c: 'R' },
    { x: 8, y: 8, w: 3, h: 1, c: 'H' },
    { x: 5, y: 9, w: 9, h: 1, c: 'M' },
    { x: 6, y: 9, w: 4, h: 1, c: 'R' },
    { x: 7, y: 10, w: 6, h: 1, c: 'D' },
    { x: 10, y: 10, w: 3, h: 1, c: 'R' },
    { x: 11, y: 11, w: 2, h: 1, c: 'M' },
    { x: 2, y: 9, w: 3, h: 1, c: 'R' },
    { x: 3, y: 9, w: 1, h: 1, c: 'H' },
    { x: 1, y: 10, w: 3, h: 1, c: 'M' },
  ];
  // Style B unfurled scarf neck & front drape when running
  const SCARF_RUN_COLLAR = [
    { x: 7, y: 9, w: 6, h: 1, c: 'R' },
    { x: 8, y: 10, w: 5, h: 1, c: 'M' },
    { x: 11, y: 11, w: 2, h: 2, c: 'R' },
    { x: 11, y: 13, w: 2, h: 1, c: 'M' },
  ];
  const SCARF_RUN_TAIL_1 = [
    { x: 2, y: 9, w: 5, h: 1, c: 'R' },
    { x: -3, y: 8, w: 6, h: 1, c: 'M' },
    { x: -8, y: 9, w: 6, h: 1, c: 'R' },
  ];
  const SCARF_RUN_TAIL_2 = [
    { x: 2, y: 8, w: 5, h: 1, c: 'M' },
    { x: -3, y: 9, w: 6, h: 1, c: 'R' },
    { x: -8, y: 8, w: 6, h: 1, c: 'M' },
  ];
  const SCARF_DUCK_1 = [
    ...HAT_DUCK,
    { x: 14, y: 3, w: 2, h: 4, c: 'R' },
    { x: 15, y: 6, w: 2, h: 2, c: 'M' },
    { x: 7, y: 2, w: 7, h: 1, c: 'R' },
    { x: 2, y: 1, w: 6, h: 1, c: 'M' },
    { x: -1, y: 2, w: 4, h: 1, c: 'R' },
  ];
  const SCARF_DUCK_2 = [
    ...HAT_DUCK,
    { x: 14, y: 3, w: 2, h: 4, c: 'R' },
    { x: 15, y: 6, w: 2, h: 2, c: 'M' },
    { x: 7, y: 3, w: 7, h: 1, c: 'M' },
    { x: 2, y: 2, w: 6, h: 1, c: 'R' },
    { x: -1, y: 1, w: 4, h: 1, c: 'M' },
  ];

  // Offline Web Audio retro chiptune synthesizer
  let audioCtx = null;
  let muted = Boolean(options.muted);
  function beep(freq, duration, type = 'square', gainPeak = 0.055, delay = 0) {
    if (muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch {}
  }

  function playJumpSfx() { beep(520, 0.075, 'square', 0.045); }
  function playMilestoneSfx() {
    beep(660, 0.07, 'square', 0.05, 0);
    beep(990, 0.14, 'square', 0.05, 0.08);
  }
  function playCrashSfx() {
    beep(180, 0.12, 'sawtooth', 0.06, 0);
    beep(115, 0.18, 'square', 0.055, 0.09);
  }

  // Game state
  let colorMode = options.color === 'black' ? 'black' : 'white';
  let visualScale = Math.max(0.5, Math.min(2.0, Number(options.visualScale) || 1));
  let winterMode = Boolean(options.winterMode);
  let status = 'idle'; // 'idle' | 'running' | 'gameover'
  let highScore = Math.max(0, Number(options.highScore) || 0);
  let score = 0;
  let distance = 0;
  let speed = 160;
  let dinoY = GROUND_Y;
  let dinoVy = 0;
  let isDucking = false;
  let isJumpHeld = false;
  let animTimer = 0;
  let animFrame = 0;
  let scarfTilt = 0;
  let scarfTiltVel = 0;
  let flashTimer = 0;
  let flashScore = 0;
  let lastMilestone = 0;
  let gameOverCooldown = 0;
  let nextObstacleIn = 95;
  let obstacles = [];
  let clouds = [];
  let stars = [];
  let pebbles = [];
  let dust = [];

  let logicalW = 360;
  let scale = 1.5;
  let dpr = 1;
  let rafId = 0;
  let lastTs = 0;
  let disposed = false;

  const GRAVITY = 620;
  const FAST_FALL_GRAVITY = 1950;
  const JUMP_VEL = -194;
  const BASE_SPEED = 162;
  const MAX_SPEED = 350;

  function initScenery() {
    pebbles = [];
    for (let x = 0; x < 640; x += 10 + Math.random() * 18) {
      pebbles.push({
        x,
        y: GROUND_Y + 2 + Math.floor(Math.random() * 4),
        w: Math.random() < 0.65 ? 2 : 4,
        h: 1,
        bump: Math.random() < 0.18,
      });
    }
    clouds = [];
    for (let i = 0; i < 4; i++) {
      clouds.push({
        x: 60 + i * 130 + Math.random() * 50,
        y: 8 + Math.random() * 18,
        speed: 14 + Math.random() * 10,
      });
    }
    stars = [];
    for (let i = 0; i < 12; i++) {
      stars.push({
        x: Math.random() * 520,
        y: 4 + Math.random() * 24,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  initScenery();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(160, Math.round(rect.width || canvas.clientWidth || 360));
    const cssH = Math.max(64, Math.round(rect.height || canvas.clientHeight || 88));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    scale = (cssH / LOGICAL_H) * visualScale;
    logicalW = cssW / scale;
  }

  function drawMatrix(matrix, x, y, fill = '#ffffff', pixelSize = 1) {
    ctx.fillStyle = fill;
    for (let row = 0; row < matrix.length; row++) {
      const line = matrix[row];
      let runStart = -1;
      for (let col = 0; col <= line.length; col++) {
        const ch = col < line.length ? line[col] : '.';
        if (ch === '#') {
          if (runStart < 0) runStart = col;
        } else if (runStart >= 0) {
          ctx.fillRect(
            Math.round(x + runStart * pixelSize),
            Math.round(y + row * pixelSize),
            Math.ceil((col - runStart) * pixelSize),
            Math.ceil(pixelSize)
          );
          runStart = -1;
        }
      }
    }
  }

  function spawnDust(count, vxScale = 1) {
    for (let i = 0; i < count; i++) {
      dust.push({
        x: DINO_X + 4 + Math.random() * 10,
        y: GROUND_Y - 1 - Math.random() * 2,
        vx: -(28 + Math.random() * 45) * vxScale,
        vy: -(8 + Math.random() * 26),
        life: 0.25 + Math.random() * 0.22,
        maxLife: 0.45,
        size: Math.random() < 0.5 ? 1 : 1.5,
      });
    }
  }

  function spawnObstacle() {
    const canSpawnPtero = score >= 180;
    const roll = Math.random();
    if (canSpawnPtero && roll < 0.24) {
      // Three classic altitudes: low (jump), mid (duck!), high (safe)
      const heights = [GROUND_Y - 3, GROUND_Y - 16, GROUND_Y - 29];
      const bottom = heights[Math.floor(Math.random() * heights.length)];
      obstacles.push({
        kind: 'ptero',
        x: logicalW + 18,
        y: bottom - PTERO_1.length,
        w: PTERO_1[0].length,
        h: PTERO_1.length,
        speedOffset: (Math.random() - 0.35) * 18,
      });
      return;
    }

    const tall = score >= 70 && Math.random() < 0.45;
    const count = tall
      ? (score >= 220 && Math.random() < 0.42 ? 2 : 1)
      : (score >= 120 && Math.random() < 0.3 ? 3 : Math.random() < 0.45 ? 2 : 1);
    const sprite = tall ? CACTUS_TALL : CACTUS_SMALL;
    const step = sprite[0].length - 1;
    const totalW = step * (count - 1) + sprite[0].length;
    obstacles.push({
      kind: tall ? 'cactus-tall' : 'cactus-small',
      count,
      step,
      sprite,
      x: logicalW + 14,
      y: GROUND_Y - sprite.length,
      w: totalW,
      h: sprite.length,
      speedOffset: 0,
    });
  }

  function resetToIdle() {
    status = 'idle';
    score = 0;
    distance = 0;
    speed = BASE_SPEED;
    dinoY = GROUND_Y;
    dinoVy = 0;
    isDucking = false;
    isJumpHeld = false;
    animTimer = 0;
    animFrame = 0;
    scarfTilt = 0;
    scarfTiltVel = 0;
    flashTimer = 0;
    lastMilestone = 0;
    obstacles = [];
    dust = [];
    options.onStateChange?.('idle');
  }

  function startOrRestart() {
    status = 'running';
    score = 0;
    distance = 0;
    speed = BASE_SPEED;
    dinoY = GROUND_Y;
    dinoVy = 0;
    isDucking = false;
    animTimer = 0;
    animFrame = 0;
    scarfTilt = 0;
    scarfTiltVel = 0;
    flashTimer = 0;
    lastMilestone = 0;
    obstacles = [];
    dust = [];
    nextObstacleIn = Math.max(110, logicalW * 0.45);
    options.onStateChange?.('running');
  }

  function jump() {
    if (status === 'idle') {
      startOrRestart();
      dinoVy = JUMP_VEL;
      isJumpHeld = true;
      spawnDust(5, 1.1);
      playJumpSfx();
      return;
    }
    if (status === 'gameover') {
      if (gameOverCooldown <= 0) {
        resetToIdle();
      }
      return;
    }
    if (dinoY >= GROUND_Y - 0.5) {
      dinoVy = JUMP_VEL;
      isJumpHeld = true;
      isDucking = false;
      spawnDust(5, 1.0);
      playJumpSfx();
    }
  }

  function releaseJump() {
    isJumpHeld = false;
    if (dinoVy < -78) dinoVy = -78;
  }

  function setDuck(active) {
    if (status !== 'running') return;
    isDucking = Boolean(active);
  }

  function checkCollision() {
    const duckingOnGround = isDucking && dinoY >= GROUND_Y - 0.5;
    // Forgiving Chrome-style inset hitbox
    const dx = DINO_X + (duckingOnGround ? 4 : 5);
    const dy = duckingOnGround ? GROUND_Y - 11 : dinoY - 19;
    const dw = duckingOnGround ? 19 : 11;
    const dh = duckingOnGround ? 10 : 17;

    for (const obs of obstacles) {
      const padX = obs.kind === 'ptero' ? 3 : 2.5;
      const padY = obs.kind === 'ptero' ? 3 : 2;
      const ox = obs.x + padX;
      const oy = obs.y + padY;
      const ow = Math.max(4, obs.w - padX * 2);
      const oh = Math.max(4, obs.h - padY * 2);
      if (dx < ox + ow && dx + dw > ox && dy < oy + oh && dy + dh > oy) {
        return true;
      }
    }
    return false;
  }

  function update(dt) {
    if (gameOverCooldown > 0) gameOverCooldown = Math.max(0, gameOverCooldown - dt);

    // Subtle idle star twinkle even when idle
    for (const s of stars) s.phase += dt * 1.8;

    if (status !== 'running') return;

    speed = Math.min(MAX_SPEED, BASE_SPEED + score * 0.24);
    const move = speed * dt;
    distance += move;
    score = Math.floor(distance / 14);

    if (score > highScore) {
      highScore = score;
    }

    const milestone = Math.floor(score / 100);
    if (milestone > lastMilestone && score >= 100) {
      lastMilestone = milestone;
      flashScore = milestone * 100;
      flashTimer = 1.25;
      playMilestoneSfx();
    }
    if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);

    // Dino vertical physics
    const wasInAir = dinoY < GROUND_Y;
    if (wasInAir || dinoVy < 0) {
      const g = isDucking ? FAST_FALL_GRAVITY : GRAVITY;
      dinoVy += g * dt;
      dinoY += dinoVy * dt;
      if (dinoY >= GROUND_Y) {
        dinoY = GROUND_Y;
        dinoVy = 0;
        if (wasInAir) scarfTiltVel += 7.5;
        spawnDust(4, 0.8);
      }
    }

    // J4-C second-order spring-damped scarf tilt physics (with landing bounce)
    const inAirNow = dinoY < GROUND_Y - 0.5;
    const targetTilt = inAirNow ? Math.max(-1.1, Math.min(1.1, -dinoVy / 145)) : 0;
    const tiltAcc = (targetTilt - scarfTilt) * 135 - scarfTiltVel * 14;
    scarfTiltVel += tiltAcc * dt;
    scarfTilt += scarfTiltVel * dt;

    // Leg & wing animation
    animTimer += dt;
    const frameInterval = Math.max(0.055, 0.115 - (speed - BASE_SPEED) * 0.00025);
    if (animTimer >= frameInterval) {
      animTimer = 0;
      animFrame = 1 - animFrame;
      if (dinoY >= GROUND_Y && Math.random() < 0.45) spawnDust(1, 0.7);
    }

    // Scenery parallax
    for (const p of pebbles) {
      p.x -= move;
      if (p.x + p.w < -4) {
        p.x = logicalW + 8 + Math.random() * 28;
        p.y = GROUND_Y + 2 + Math.floor(Math.random() * 4);
      }
    }
    for (const c of clouds) {
      c.x -= c.speed * dt;
      if (c.x < -30) {
        c.x = logicalW + 20 + Math.random() * 70;
        c.y = 6 + Math.random() * 20;
      }
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
      p.life -= dt;
      if (p.life <= 0) dust.splice(i, 1);
    }

    // Obstacles
    nextObstacleIn -= move;
    if (nextObstacleIn <= 0) {
      spawnObstacle();
      const minGap = 92 + (speed - BASE_SPEED) * 0.42;
      const maxGap = minGap + 105;
      nextObstacleIn = minGap + Math.random() * (maxGap - minGap);
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.x -= (speed + obs.speedOffset) * dt;
      if (obs.x + obs.w < -24) obstacles.splice(i, 1);
    }

    if (checkCollision()) {
      status = 'gameover';
      gameOverCooldown = 0.28;
      playCrashSfx();
      options.onHighScore?.(highScore);
      options.onStateChange?.('gameover');
    }
  }

  function padScore(n) {
    return String(Math.min(99999, Math.floor(n))).padStart(5, '0');
  }

  function render() {
    resize();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.scale(scale * dpr, scale * dpr);
    if (visualScale !== 1) {
      const yOffset = (canvas.height / (scale * dpr)) - LOGICAL_H;
      ctx.translate(0, yOffset);
    }
    ctx.imageSmoothingEnabled = false;

    const fgHex = colorMode === 'black' ? '#111111' : '#ffffff';
    const fgRgb = colorMode === 'black' ? '17,17,17' : '255,255,255';

    // Twinkling subtle stars (non-edge mode only)
    if (!edgeMode) {
      for (const s of stars) {
        if (s.x > logicalW) continue;
        const alpha = 0.1 + 0.14 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(${fgRgb},${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
      }
    }

    // Soft parallax clouds (in edge mode, show only during active play/gameover)
    if (!edgeMode || status !== 'idle') {
      for (const c of clouds) {
        if (c.x > logicalW + 25) continue;
        drawMatrix(CLOUD_SPRITE, c.x, c.y, edgeMode ? `rgba(${fgRgb},0.16)` : `rgba(${fgRgb},0.20)`, 0.9);
      }
    }

    // Crisp ground line & pebbles (omitted in edgeMode: the input box top edge IS the ground)
    if (!edgeMode) {
      ctx.fillStyle = `rgba(${fgRgb},0.72)`;
      ctx.fillRect(0, GROUND_Y, Math.ceil(logicalW), 1);
      for (const p of pebbles) {
        if (p.x > logicalW + 6) continue;
        if (p.bump) {
          ctx.fillStyle = `rgba(${fgRgb},0.72)`;
          ctx.fillRect(Math.round(p.x), GROUND_Y - 1, 3, 1);
        } else {
          ctx.fillStyle = `rgba(${fgRgb},0.38)`;
          ctx.fillRect(Math.round(p.x), p.y, p.w, p.h);
        }
      }
    }

    // Pixel dust
    for (const p of dust) {
      const a = Math.max(0, Math.min(1, p.life / p.maxLife)) * 0.65;
      ctx.fillStyle = `rgba(${fgRgb},${a.toFixed(2)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Obstacles
    for (const obs of obstacles) {
      if (obs.kind === 'ptero') {
        const sprite = animFrame === 0 ? PTERO_1 : PTERO_2;
        drawMatrix(sprite, obs.x, obs.y, fgHex, 1);
      } else {
        for (let k = 0; k < obs.count; k++) {
          drawMatrix(obs.sprite, obs.x + k * obs.step, obs.y, fgHex, 1);
        }
      }
    }

    // T-Rex
    const duckingOnGround = status === 'running' && isDucking && dinoY >= GROUND_Y - 0.5;
    let dinoSprite;
    if (status === 'gameover') {
      dinoSprite = DINO_DEAD;
    } else if (status === 'idle' || dinoY < GROUND_Y - 0.5) {
      dinoSprite = DINO_IDLE;
    } else if (duckingOnGround) {
      dinoSprite = animFrame === 0 ? DINO_DUCK_1 : DINO_DUCK_2;
    } else {
      dinoSprite = animFrame === 0 ? DINO_RUN_1 : DINO_RUN_2;
    }
    const spriteY = dinoY - dinoSprite.length;
    drawMatrix(dinoSprite, DINO_X, spriteY, fgHex, 1);

    // Winter theme animated hat & red scarf (J4-C spring jump/fall + landing bounce)
    if (winterMode) {
      const drawOverlay = parts => {
        for (const p of parts) {
          ctx.fillStyle = WINTER_PAL[p.c] || '#ef4444';
          ctx.fillRect(Math.round(DINO_X + p.x), Math.round(spriteY + p.y), Math.ceil(p.w), Math.ceil(p.h));
        }
      };
      if (duckingOnGround) {
        drawOverlay(animFrame === 0 ? SCARF_DUCK_1 : SCARF_DUCK_2);
      } else if (status === 'running') {
        const pomDy = Math.round(Math.max(-1, Math.min(1, scarfTilt)));
        drawOverlay(HAT_STAND_BASE);
        ctx.fillStyle = WINTER_PAL.W;
        ctx.fillRect(Math.round(DINO_X + 6), Math.round(spriteY - 2 + pomDy), 2, 2);
        drawOverlay(SCARF_RUN_COLLAR);
        if (dinoY < GROUND_Y - 0.5 || Math.abs(scarfTilt) > 0.14) {
          const factors = [0.20, 0.44, 0.72, 1.0];
          const cols = ['R', 'M', 'R', 'M'];
          const step = 14 / factors.length;
          for (let i = 0; i < factors.length; i++) {
            const x1 = 6 - (i + 1) * step;
            const y1 = 9 + Math.round(scarfTilt * factors[i] * 5.0);
            ctx.fillStyle = WINTER_PAL[cols[i]];
            ctx.fillRect(Math.round(DINO_X + x1), Math.round(spriteY + y1), Math.ceil(step + 1.2), 1);
          }
        } else {
          drawOverlay(animFrame === 0 ? SCARF_RUN_TAIL_1 : SCARF_RUN_TAIL_2);
        }
      } else {
        drawOverlay(SCARF_IDLE);
      }
    }

    // Scoreboard (in edgeMode, show only while running or game over so idle stays ultra-clean)
    const scoreRight = logicalW - (options.scoreRightInset ?? 8);
    if (!edgeMode || status !== 'idle') {
      ctx.font = 'bold 7.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      const showScore = flashTimer <= 0 || Math.floor(flashTimer * 8) % 2 === 0;
      const displayScore = flashTimer > 0 ? flashScore : score;
      if (highScore > 0) {
        ctx.fillStyle = `rgba(${fgRgb},0.58)`;
        ctx.fillText(`HI ${padScore(highScore)}`, scoreRight - 34, 6);
      }
      if (showScore) {
        ctx.fillStyle = fgHex;
        ctx.fillText(padScore(displayScore), scoreRight, 6);
      }
    }

    // Idle prompt or Game Over overlay
    ctx.textAlign = 'center';
    if (status === 'idle') {
      if (!edgeMode) {
        ctx.fillStyle = `rgba(${fgRgb},0.68)`;
        ctx.font = '600 6.8px system-ui, -apple-system, sans-serif';
        const hint = options.idleHint || '点击或按 Space 开始 · ↑跳 ↓蹲';
        ctx.fillText(hint, logicalW * 0.52, 24);
      }
    } else if (status === 'gameover') {
      ctx.fillStyle = fgHex;
      ctx.font = 'bold 8.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText('G A M E   O V E R', logicalW * 0.5, 16);
      drawMatrix(REPLAY_ICON, logicalW * 0.5 - REPLAY_ICON[0].length / 2, 29, fgHex, 1);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (disposed) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  resize();
  rafId = requestAnimationFrame(loop);

  return {
    jump,
    releaseJump,
    setDuck,
    resetToIdle,
    startOrRestart,
    resize,
    setMuted(next) { muted = Boolean(next); },
    isMuted() { return muted; },
    setColor(next) { colorMode = next === 'black' ? 'black' : 'white'; },
    setWinterMode(next) { winterMode = Boolean(next); },
    setVisualScale(next) {
      visualScale = Math.max(0.5, Math.min(2.0, Number(next) || 1));
      resize();
    },
    setHighScore(val, force = false) {
      const n = Math.max(0, Number(val) || 0);
      if (force || n > highScore) highScore = n;
    },
    getHighScore() { return highScore; },
    getStatus() { return status; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      try { audioCtx?.close(); } catch {}
      audioCtx = null;
    },
  };
}
