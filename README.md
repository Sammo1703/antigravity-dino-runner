# 🦖 antigravity-dino-runner

<p align="center">
  <img src="assets/logo.svg" alt="Antigravity Dino Runner Logo" width="88" />
</p>

<p align="center">
  <strong>An offline Chrome Dinosaur runner plugin that runs directly on top of Antigravity's chat input box.</strong><br/>
  <strong>一款完全离线运行、直接站在 Antigravity 对话框上沿奔跑的像素小恐龙跑酷插件。</strong>
</p>

<p align="center">
  <a href="#english">English</a> · <a href="#中文说明">中文说明</a>
</p>

---

<a id="english"></a>

## English

**Antigravity Dino Runner** puts the classic Chrome T-Rex Runner directly on the top edge of your Antigravity chat input box — with a completely transparent background, no framing box, and **100% offline execution** — so you can jump over cacti and duck under pterodactyls while waiting for the agent to finish thinking.

### Features

- **Input-Box Edge as the Ground**: Zero background card, zero border — the pixel dinosaur and obstacles stand and run directly along the top border of the chat input box.
- **Winter Theme Auto-Adaptation**: Automatically detects Antigravity's winter snow ridge (`holiday-snow-ridge-hit`) and lifts the runner onto the snowdrift while dressing the dinosaur in a **winter red beanie (white pom-pom)** and an **animated red scarf** (cozily wrapped with a short tail when idle, unfurling with spring-damped jump/fall & landing bounce physics while running and leaping). Returns to normal automatically when the winter theme is off.
- **100% Offline & Zero Dependencies**: All pixel-art sprites (idle, running, ducking, crashed, cacti clusters, 2-frame pterodactyls, clouds), physics, and retro 8-bit Web Audio sound effects are self-contained locally with zero external network requests.
- **Zero Typing Interference**: Keyboard input inside the chat composer is never hijacked. Clicking the dinosaur never flashes or steals the input box focus ring; when idle, the upper region stays click-through so chat text remains selectable.
- **One-Handed Mouse or Keyboard Play**:
  - **Jump / Start**: `Left Click` / `Space` / `↑` / `W`
  - **Duck / Fast-Drop**: Hold `Right Click` (context menu suppressed) / `↓` / `S`
  - **After Game Over**: Click or press `Space` once to clear obstacles and return calmly to idle; click again to start a new run.
- **Side Pane Control Center**: Built-in Antigravity Side Pane (`Aux Pane`) lets you play in a standalone view and customize:
  - Toggle display above the input box / collapse into a minimal corner pill
  - Switch sprite color between **White** (dark themes) and **Black** (light themes)
  - Smoothly scale dinosaur & obstacle size (**60% – 180%**)
  - Mute / unmute 8-bit SFX
  - Persistent local high score with one-click reset

### Requirements

- **Antigravity App** (desktop) with **Node.js 20+** available on `PATH`.
- **Input-box overlay** requires Antigravity launched with a local DevTools debugging port (`--remote-debugging-port`, i.e. `DevToolsActivePort` present — the same setup used by `agy-capsule`).
- Without CDP enabled, the **Side Pane** game still runs 100% offline.

### Installation

#### Windows

```bat
git clone https://github.com/Sammo1703/antigravity-dino-runner.git
cd antigravity-dino-runner
install.bat
```

To uninstall:

```bat
uninstall.bat
```

#### macOS / Linux

```bash
git clone https://github.com/Sammo1703/antigravity-dino-runner.git
cd antigravity-dino-runner
sh install.sh
```

To uninstall:

```bash
sh uninstall.sh
```

#### Manual Installation

Copy the repository contents (excluding `.git`) to:

- **Windows**: `%USERPROFILE%\.gemini\config\plugins\dino-runner`
- **macOS / Linux**: `~/.gemini/config/plugins/dino-runner`

Antigravity automatically discovers and starts the plugin without needing a manual restart.

### Project Structure

```text
antigravity-dino-runner/
├── plugin.json                         # Antigravity plugin manifest
├── assets/logo.svg                     # Pixel T-Rex icon
├── sidecars/dino_runner/
│   ├── sidecar.json                    # Sidecar + Aux Pane UI declaration
│   ├── main.mjs                        # Sidecar entry, state persistence, hot-reload watcher
│   ├── injector.mjs                    # Local CDP Shadow-DOM injector for the input box edge
│   ├── dino_game.mjs                   # 100% offline Canvas pixel-art game engine & Web Audio SFX
│   ├── sidecar_ui.mjs                  # Side Pane settings & playable preview UI
│   └── loopback_fetch.mjs              # Safe loopback HTTP helper for local ports
├── install.bat / uninstall.bat         # Windows installer scripts
├── install.sh / uninstall.sh           # macOS / Linux installer scripts
└── LICENSE                             # MIT License
```

---

<a id="中文说明"></a>

## 中文说明

**Antigravity Dino Runner** 是一款为 Antigravity 打造的完全离线像素小恐龙跑酷插件。没有多余的背景框和遮挡卡片，直接以主聊天输入框的上边缘作为地面，让你在等待模型思考和生成回复时随时开跑。

### 核心特性

- **以对话框上沿为地面**：完全透明背景、无边框无卡片，纯白（或纯黑）像素小恐龙与仙人掌直接贴齐站在输入框上沿奔跑跳跃。
- **冬日主题自动适配**：自动识别 Antigravity 冬日主题的积雪层，将跑道底边贴合到雪堆顶部，同时为小恐龙戴上**白绒球像素小红帽**和**动态红围巾**（待机时蓬松卷起配微翘小尾巴，奔跑时自动展开，起跳、下落与落地时带有弹性阻尼上下飘动与帽球联动）；关闭冬日主题后自动恢复原状。
- **100% 离线零依赖**：全部像素精灵（待机、奔跑、下蹲、撞击、高矮仙人掌簇、双帧翼龙、云朵）、物理碰撞和 8-bit 复古合成音效均本地内置，零外部网络请求。
- **不干扰正常聊天**：在输入框内打字时绝不拦截按键；点击跳跃不会导致输入框焦点边框闪烁；待机状态下上方透明区域自动穿透点击，不遮挡聊天内容选择。
- **单手鼠标 / 键盘双操作**：
  - **跳跃 / 开跑**：`鼠标左键` / `Space` / `↑` / `W`
  - **下蹲 / 空中速降**：`按住鼠标右键`（已屏蔽右键菜单） / `↓` / `S`
  - **死亡结算后**：单击或按 `Space` 先清空障碍物回到安静站立的初始状态，再次点击才开始新一局。
- **侧边栏控制面板**：内置 Antigravity 侧边栏（Aux Pane）面板，支持独立游玩并实时调节：
  - 开关输入框上方显示 / 折叠为角落小胶囊
  - 手动切换恐龙与障碍物颜色（**白色** / **黑色**），适配深浅色主题
  - 无级调节恐龙与障碍物缩放大小（**60% – 180%**）
  - 开关离线 8-bit 音效
  - 本地持久化保存最高分，支持一键重置

### 环境要求

- **Antigravity 桌面端**，且系统已安装 **Node.js 20+**。
- **输入框上方挂载**需要 Antigravity 启用了本地调试端口（`--remote-debugging-port`，存在 `DevToolsActivePort`，与 `agy-capsule` 相同条件）。
- 未开启 CDP 时，侧边栏面板内的小恐龙依然可以完整离线游玩。

### 安装与卸载

#### Windows 一键安装

```bat
git clone https://github.com/Sammo1703/antigravity-dino-runner.git
cd antigravity-dino-runner
install.bat
```

卸载：

```bat
uninstall.bat
```

#### macOS / Linux 一键安装

```bash
git clone https://github.com/Sammo1703/antigravity-dino-runner.git
cd antigravity-dino-runner
sh install.sh
```

卸载：

```bash
sh uninstall.sh
```

#### 手动安装

将仓库内容复制到插件目录即可自动生效，无需重启：

- **Windows**：`%USERPROFILE%\.gemini\config\plugins\dino-runner`
- **macOS / Linux**：`~/.gemini/config/plugins/dino-runner`

### 开源协议

本项目基于 [MIT License](LICENSE) 开源。
