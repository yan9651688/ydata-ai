# 深入浅出 pstack

面向工程师的原创交互式 [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) 源码剖析与学习面板，所有统计数字与机制解析均直接核验自 `pstack v0.15.50` 一手源码。

- 在线访问：[https://yan9651688.github.io/deep-dive-pstack/](https://yan9651688.github.io/deep-dive-pstack/)
- 源码仓库：[https://github.com/yan9651688/deep-dive-pstack](https://github.com/yan9651688/deep-dive-pstack)

[![深入浅出 pstack 首页仪表盘](docs/assets/overview-dashboard.png)](https://yan9651688.github.io/deep-dive-pstack/)

## 核心实测数据与版本演进

本站直接盘点 `cursor/plugins/pstack` 最新主干（`v0.15.50`）源码，并追踪其自早期 `v0.15.25` 以来的关键结构演化。

| 剖析维度 | 早期版本 (`v0.15.25`) | 最新实测 (`v0.15.50`) |
| :--- | :--- | :--- |
| 技能总数 (`SKILL.md`) | 54 个（53 个禁用自动调用） | 59 个（58 个设置 `disable-model-invocation: true`，仅 `setup-pstack` 自动触发） |
| 路由流程 (`playbooks/`) | 23 套 | 22 套（收束为 `autopilot-full` 与 `autopilot-stack` 两类自治终态） |
| 可执行脚本代码量 | 约 7,000 行 | 22,236 行（含 18,185 行 `statechart` TLA+ 与 Lean 4 管线、3,810 行 `watch-pr`） |
| 默认模型路由 | Grok 4.7 与 Opus 5.5 | `# defaults: 3`：Opus 5.5 `-fast` 主力，Fable 5.2 / Opus 5.5 / Gemini 4 Neon 三族评审 |
| 验证方式 | 真机实测 (`verify-<app>`) | 双轨验证：实机行为验证与 TLA+ / Lean 4 形式化模型检验 |
| 本站学习体验 | 静态文档阅读 | 11 个交互视图（含新手 5 分钟实战）、6 张交互式 SVG 图表、Playbook 路由模拟器、三档预算配置器与 `Cmd+K` 全局检索 |

<details>
<summary>展开更多线上实拍图：新手 5 分钟上手、五层架构图与三模型预算配置器</summary>

![新手 5 分钟上手互动拼装器](docs/assets/quickstart-guide.png)

![五层认知调度架构图](docs/assets/five-layer-architecture.png)

![三模型调度与预算配置器](docs/assets/models-budget.png)

</details>

## pstack 核心调度结构

`pstack` 通过单一路由入口 `/poteto-mode` 按需加载规则，避免把全部 59 个技能文件塞进普通对话上下文。子代理启动时在首行读取 `worker.md`，以同步主线程的操作约束。

```mermaid
flowchart TD
    U["用户短提示 + 验收标准"] --> L1["L1 分派层: /poteto-mode 单入口 (58/59 技能静默)"]
    L1 --> L2["L2 编排层: 22 套 Playbooks 写入 Todo 清单"]
    L2 --> L3["L3 协同层: architect / arena / swarm / interrogate + worker.md 注入"]
    L3 --> L4["L4 约束层: 24 条叶节点原则 + unslop / no-comments 清洗"]
    L4 --> L5["L5 验证与交付: verify-app + statechart (18,185 行) + watch-pr (3,810 行)"]
    L5 -. "/correct 与 /reflect 结构化回写" .-> L1
```

## 交互模块地图

左侧导航按 Diátaxis 与 Learn/Reference 二分组织为 3 组 6 项（`开始使用`、`理解机制`、`工具与词典`），所有既有细分锚点均自动映射到对应页内分段标签，确保零断链。

| 一级入口 | 覆盖锚点 | 解决的问题 |
| :--- | :--- | :--- |
| 首页总览 | `#overview` | 双 Harness 等权重实操入口、4 张 Codex CLI 中文标注涂鸦速懂图与核心数据面板 |
| 5 分钟真机实操 | `#quickstart` | Google Antigravity 与 Codex CLI 等权重 5 步真机实操（安装、真实 150% Bug 复现、5 要素拼装、修前修后对比与救场口令） |
| 工作原理与演进 | `#mechanism` (`#architecture` / `#multi-agent` / `#verification` / `#philosophy`) | 页内 4 分段承接五层架构图、多代理协同拓扑、双轨验证与五级防御阶梯、核心哲学与演进 |
| 场景路由模拟器 | `#playbooks` | 输入真实需求实时推演 22 套 Playbook 流程与验收证据 |
| 技能与原则词典 | `#reference` (`#skills` / `#principles`) | 页内 2 分段检索全部 59 个技能与 24 条工程原则 |
| 预算与提示词工具 | `#toolkit` (`#models` / `#practice`) | 页内 2 分段提供三模型预算配置器（一键导出 `pstack-models.mdc`）与 Bad/Good 提示词和 10 步落地清单 |

## 数据溯源与边界

本仓库的所有指标均来自代码静态数据文件，并可与上游源码对照核验。

- 技能与原则数据：`src/data/skillsCatalog.ts`（35 个功能技能与 24 条原则，共 59 项，含每份 `SKILL.md` 精确词数）
- 流程与路由关键词：`src/data/playbooksData.ts`（22 套 Playbooks 词数与步骤）
- 模型角色与降档算法：`src/data/modelsData.ts`（9 个默认角色，复现 `setup-pstack` 的 `xhigh > high > medium > low` 降档规则）
- 脚本统计与演进数据：`src/data/pstackData.ts`（5 组脚本资产共计 22,236 行）

当前边界如下。

- 本站呈现的是 `pstack v0.15.50` 的静态源码快照，不会在运行时动态拉取 GitHub 上游提交。
- Playbook 路由模拟器基于关键词权重做前端本地匹配，用于帮助理解路由逻辑，不等同于真实大模型的语义判断。

## 本地运行与构建

需要 Node.js 20 及以上版本与 npm。仓库使用 React 19、TypeScript 5.8、Vite 6 与 Tailwind CSS 4，采用相对路径构建配置（`vite.config.ts` 中 `base: './'`）。

```bash
git clone https://github.com/yan9651688/deep-dive-pstack.git
cd deep-dive-pstack
npm ci
npm run dev
```

执行生产类型检查与打包：

```bash
npm run build
npm run preview
```

仓库通过 `.github/workflows/deploy.yml` 在每次推送 `main` 分支时自动构建并发布到 GitHub Pages。

### 同步上游新版本 pstack

上游 `cursor/plugins/pstack` 发布新版本后，按以下步骤更新数据文件：

1. 拉取最新的 `cursor/plugins` 仓库并查看 `pstack/plugin.json` 中的版本号。
2. 统计 `pstack/skills/` 下的技能目录、词数、`disable-model-invocation` 标记与脚本行数，同步至 `src/data/pstackData.ts` 与 `src/data/skillsCatalog.ts`。
3. 核对 `pstack/skills/poteto-mode/playbooks/` 与 `pstack/skills/setup-pstack/SKILL.md`，更新 `src/data/playbooksData.ts` 与 `src/data/modelsData.ts`。
4. 运行 `npm run build` 验证零类型错误后推送 `main`。

## 项目结构

```text
deep-dive-pstack/
├── .github/workflows/deploy.yml   # GitHub Pages 自动构建与发布流程
├── docs/assets/                   # README 使用的 1440x900 实拍截图
├── public/wechat-qr.jpg           # 作者微信交流二维码
└── src/
    ├── App.tsx                    # 主布局壳、Hash 路由与全局搜索/弹窗状态
    ├── data/                      # 5 个一手数据模块 (skills / playbooks / models / pstack / quickstart)
    └── components/
        ├── charts/                # 柱状图、环形图、面积迷你图与时间线
        ├── diagrams/              # 6 张定制交互式 SVG 架构与理解图
        ├── layout/                # 270px 侧栏、70px 顶栏、新手引导条、全局搜索与微信弹窗
        └── views/                 # 11 个核心学习视图
```

## 致谢与作者

- 上游源码与理念：[cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack)（作者 Lauren Tan / poteto）
- 仪表盘视觉体系参考：[Modernize React Free Dashboard](https://modernize-react-free.netlify.app/dashboard)
- 原创作者：**颜** · GitHub [@yan9651688](https://github.com/yan9651688)

<details>
<summary>展开作者微信二维码（探讨 pstack、AI Coding 与工程实践）</summary>

<br />

<img src="public/wechat-qr.jpg" alt="作者 颜 的微信二维码" width="240" />

</details>
