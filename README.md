# YDATA AI · 深入浅出 AI 编程

面向新手与工程师的原创多板块 AI 编程与 Skill 综合实战教程站。首个已完整上线的核心板块为 [cursor/plugins/pstack](https://github.com/cursor/plugins/tree/main/pstack) 源码剖析与真机实操手册，所有统计数字与机制解析均直接核验自上游最新主干一手源码。

- 在线访问：[https://yan9651688.github.io/deep-dive-pstack/](https://yan9651688.github.io/deep-dive-pstack/)
- 源码仓库：[https://github.com/yan9651688/deep-dive-pstack](https://github.com/yan9651688/deep-dive-pstack)

[![YDATA AI · 深入浅出 AI 编程总站首页](docs/assets/ydata-platform-hub.png)](https://yan9651688.github.io/deep-dive-pstack/)

## 平台板块与更新机制

本站采用「平台外壳 × 可插拔专题注册表（`src/data/tracksRegistry.ts`）」与数据驱动「站内更新动态（`src/data/changelogData.ts`）」架构：

- **已上线板块**：**pstack 施工手册**（`#/pstack/overview`，包含 5 分钟双工具实操、60 个技能清单、22 套流程与 24 条开发规矩）
- **规划预告板块**：**Skill 编写与精选库**、**Google Antigravity × Codex 实战指南**、**AI 编程避坑与提问模板**（均在总站广场以路线图预告展示，无空白死页）
- **有状态更新弹窗**：新访客首屏零打扰（仅顶栏亮红点提示），回访老访客检测到新一期内容自动弹窗一次并支持一键直达新页面；所有历史单专题书签（`#quickstart` / `#skills` / `#multi-agent` / `#models` 等）与本地 5 分钟实操进度 100% 自动兼容。

## pstack 板块核心实测数据与架构演进

本站直接盘点 `cursor/plugins/pstack` 最新主干源码（已同步至上游 `0.15.51` / commit `aa9d1df`），并追踪其自早期双模型阶段以来的关键结构演化。

| 剖析维度 | 早期阶段 | 最新主干实测 |
| :--- | :--- | :--- |
| 技能总数 (`SKILL.md`) | 54 个（53 个禁用自动调用） | 60 个（59 个设置 `disable-model-invocation: true`，仅 `setup-pstack` 自动触发；含新增 `/no-prose`） |
| 路由流程 (`playbooks/`) | 23 套 | 22 套（收束为 `autopilot-full` 与 `autopilot-stack` 两类自治终态，并升级预注册消融 `eval` 规范） |
| 可执行脚本代码量 | 约 7,000 行 | 22,236 行（含 18,185 行 `statechart` TLA+ 与 Lean 4 管线、3,810 行 `watch-pr`） |
| 默认模型路由 | 双模型分工 | `# defaults: 3`：Opus 5.5 `-fast` 主力，Fable 5.2 / Opus 5.5 / Gemini 4 Neon 三族评审 |
| 验证与治理方式 | 真机实测 (`verify-<app>`) | 双轨验证（实机 + TLA+/Lean 4 形式化证明）+ `/no-prose` 三组盲测剪枝 |
| 本站学习体验 | 静态文档阅读 | 11 个交互视图（含新手 5 分钟实战）、6 张交互式 SVG 图表、Playbook 路由模拟器、三档预算配置器与 `Cmd+K` 全局检索 |

<details>
<summary>展开更多线上实拍图：pstack 板块首页、新手 5 分钟上手、五层架构图与三模型预算配置器</summary>

![pstack 施工手册板块首页](docs/assets/overview-dashboard.png)

![新手 5 分钟上手互动拼装器](docs/assets/quickstart-guide.png)

![五层认知调度架构图](docs/assets/five-layer-architecture.png)

![三模型调度与预算配置器](docs/assets/models-budget.png)

</details>

## pstack 核心调度结构

`pstack` 通过单一路由入口 `/poteto-mode` 按需加载规则，避免把全部 60 个技能文件塞进普通对话上下文。子代理启动时在首行读取 `worker.md`，以同步主线程的操作约束。

```mermaid
flowchart TD
    U["用户短提示 + 验收标准"] --> L1["L1 分派层: /poteto-mode 单入口 (59/60 技能静默)"]
    L1 --> L2["L2 编排层: 22 套 Playbooks 写入 Todo 清单"]
    L2 --> L3["L3 协同层: architect / arena / swarm / interrogate + worker.md 注入"]
    L3 --> L4["L4 约束层: 24 条叶节点原则 + unslop / no-comments / no-prose 清洗"]
    L4 --> L5["L5 验证与交付: verify-app + statechart (18,185 行) + watch-pr (3,810 行)"]
    L5 -. "/correct、/no-prose 与 /reflect 双向回写" .-> L1
```

## 交互模块地图

左侧导航按新手认知顺序组织为 3 组 6 项（`新手入门`、`它怎么干活`、`工具与速查`），所有既有细分锚点均自动映射到对应页内分段标签，确保零断链。

| 一级入口 | 覆盖锚点（同时兼容无前缀旧书签） | 解决的问题 |
| :--- | :--- | :--- |
| YDATA AI 专题广场 | `#/` | 平台总览、站内最近更新动态、已上线板块入口与新板块路线图预告 |
| 快速看懂 | `#/pstack/overview` (`#overview`) | 双 Harness 等权重实操入口、4 张 Codex CLI 中文标注涂鸦速懂图与核心数据面板 |
| 5 分钟跟着做 | `#/pstack/quickstart` (`#quickstart`) | Google Antigravity 与 Codex CLI 等权重 5 步真机实操（安装、真实 150% Bug 复现、5 要素拼装、修前修后对比与救场口令） |
| 干活原理图解 | `#/pstack/architecture` (`#mechanism` / `#architecture` / `#multi-agent` / `#verification` / `#philosophy`) | 页内 4 分段承接五层怎么配合、多个 AI 怎么分工、做完怎么验收、为什么要这样设计 |
| 需求匹配流程 | `#/pstack/playbooks` (`#playbooks`) | 打一句真实需求，看总管从 22 套标准流程中自动挑出哪一套及对应验收证据 |
| 技能与规矩速查 | `#/pstack/skills` (`#reference` / `#skills` / `#principles`) | 页内 2 分段检索全部 60 个技能清单与 24 条开发规矩 |
| 选模型与写提问 | `#/pstack/models` (`#toolkit` / `#models` / `#practice`) | 页内 2 分段提供 AI 模型档位配置器（一键导出 `pstack-models.mdc`）与提问模板和 10 步落地清单 |

## 数据溯源与边界

本仓库的所有指标均来自代码静态数据文件，并可与上游源码对照核验。

- 技能与原则数据：`src/data/skillsCatalog.ts`（36 个功能技能与 24 条原则，共 60 项，含每份 `SKILL.md` 精确词数）
- 流程与路由关键词：`src/data/playbooksData.ts`（22 套 Playbooks 词数与步骤）
- 模型角色与降档算法：`src/data/modelsData.ts`（9 个默认角色，复现 `setup-pstack` 的 `xhigh > high > medium > low` 降档规则）
- 脚本统计与演进数据：`src/data/pstackData.ts`（5 组脚本资产共计 22,236 行）

当前边界如下。

- 本站呈现的是 `cursor/plugins/pstack` 最新主干（截至 `0.15.51` / `aa9d1df`）的静态源码快照，不会在运行时动态拉取 GitHub 上游提交。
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
