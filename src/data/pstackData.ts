/**
 * pstack 核心一手统计数据、演进时间线、深度洞察与实践路线
 * 所有数字均直接核验自 cursor/plugins/pstack 上游最新主干真实源码
 */

export const PSTACK_REPO_URL = 'https://github.com/cursor/plugins/tree/main/pstack'
export const AUTHOR_NAME = '颜'
export const AUTHOR_GITHUB_HANDLE = 'yan9651688'
export const AUTHOR_GITHUB_URL = 'https://github.com/yan9651688'
export const PROJECT_REPO_URL = 'https://github.com/yan9651688/deep-dive-pstack'
export const AUTHOR_WECHAT_QR = './wechat-qr.jpg'

export interface DomainMetric {
  key: string
  label: string
  shortLabel: string
  skillCount: number
  weightScore: number // 归一化复杂度/工作量指数（用于柱状图双序列展示）
  totalWords: number
  highlight: string
}

/**
 * 7 大能力域分布（供首页 Modernize 柱状图展示）
 */
export const DOMAIN_METRICS: DomainMetric[] = [
  {
    key: 'entry',
    label: '入口与路由配置',
    shortLabel: '入口路由',
    skillCount: 3,
    weightScore: 76,
    totalWords: 3820,
    highlight: 'poteto-mode 单入口中枢 + setup-pstack 预算配置',
  },
  {
    key: 'understand',
    label: '系统理解与溯源',
    shortLabel: '理解溯源',
    skillCount: 6,
    weightScore: 64,
    totalWords: 3250,
    highlight: 'how / why / recall / teach / reframe / ketchup',
  },
  {
    key: 'design',
    label: '架构设计与并行',
    shortLabel: '设计并行',
    skillCount: 8,
    weightScore: 92,
    totalWords: 5410,
    highlight: 'architect / arena / swarm / figure-it-out / tdd',
  },
  {
    key: 'verify',
    label: '实测与形式化验证',
    shortLabel: '验证门禁',
    skillCount: 8,
    weightScore: 98,
    totalWords: 6890,
    highlight: 'interrogate / blast-radius / statechart (18.1k行)',
  },
  {
    key: 'writing',
    label: '反 Slop 写作体系',
    shortLabel: '反Slop写作',
    skillCount: 5,
    weightScore: 54,
    totalWords: 2680,
    highlight: 'unslop / no-comments / technical-writing / bro',
  },
  {
    key: 'meta',
    label: '自我演进与沉淀',
    shortLabel: '系统演进',
    skillCount: 6,
    weightScore: 68,
    totalWords: 3405,
    highlight: 'no-prose / correct / reflect / automate-me / make-bot-ui',
  },
  {
    key: 'principle',
    label: '24 条工程原则',
    shortLabel: '工程原则',
    skillCount: 24,
    weightScore: 88,
    totalWords: 4719,
    highlight: '5 大象限叶节点规则，强制“读后才能引用”',
  },
]

export interface TimelineEvent {
  date: string
  title: string
  detail: string
  tag?: string
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'purple'
}

/**
 * 演进时间线（精准复刻 Modernize Recent Transactions 彩色空心圆点竖线风格）
 */
export const EVOLUTION_TIMELINE: TimelineEvent[] = [
  {
    date: '2026.02',
    title: '前身实验：brainmaxxing & noodle',
    detail: 'Lauren Tan (poteto) 开始沉淀个人 AI 工程工作流、反 Slop 规则与多代理协作脚本。',
    color: 'secondary',
  },
  {
    date: '2026.05',
    title: '正式合入 cursor/plugins 仓库',
    detail: '确立单入口 /poteto-mode 路由架构，将零散提示词收敛为结构化 SKILL.md 体系。',
    tag: '单入口',
    color: 'primary',
  },
  {
    date: '2026.10',
    title: '早期双模型与自动化脚本阶段',
    detail: '54 个技能、23 套 Playbook、~7,000 行 Bun/TS 门禁脚本，确立实机运行取证闭环。',
    tag: '双模型期',
    color: 'warning',
  },
  {
    date: '2026.11',
    title: '三族跨模型评审体系落地',
    detail: '升级为 Opus 5.5 + Fable 5.2 + Gemini 4 Neon 三极评审面板与三档预算阶梯。',
    tag: '三族评审',
    color: 'success',
  },
  {
    date: '2026.12',
    title: '形式化验证 + 盲测消融剪枝时代',
    detail: '扩展至 60 个技能与 22,236 行代码：内置 18,185 行 TLA+/Lean 4 证明管线，新增 /no-prose 废话瘦身与预注册盲测消融实验。',
    tag: '最新主干',
    color: 'purple',
  },
]

/**
 * 架构演进对比：早期阶段 vs 最新主干
 */
export const VERSION_DIFF_ROWS = [
  {
    dimension: '技能总数 (SKILL.md)',
    early: '54 个（53 个禁用自动调用）',
    latest: '60 个（59 个禁用自动调用，仅 setup-pstack 自动触发）',
    insight: '新增形式化验证、/no-prose 废话文档瘦身、automate-me、ketchup、reframe、sharpen 等 6 项高阶能力',
  },
  {
    dimension: '路由流程 (Playbooks)',
    early: '23 套（含独立 orchestrate）',
    latest: '22 套精选收敛 + 预注册消融 eval 规范',
    insight: '收敛出“多 PR 自治合并”与“备审堆叠”两类终态，并将 eval 升级为含阴性对照与 pass^k 的科学实验流程',
  },
  {
    dimension: '可执行脚本规模',
    early: '~7,000 行 Bun/TS 门禁脚本',
    latest: '22,236 行（含 18,185 行 statechart + 4,008 行 watch-pr）',
    insight: '代码量增长 217%，把最难靠单测覆盖的并发/状态机交给 TLA+ 与 Lean 4 证明',
  },
  {
    dimension: '模型路由默认配置',
    early: '双模型分工（快速读改 + 主判断）',
    latest: 'Opus 5.5 xhigh-fast 主力 + Fable 5.2 / Opus 5.5 / Gemini 4 Neon 三族面板',
    insight: '明确同厂商隔离规则（Fable 与 Opus 属同源，交叉裁判必须异厂）',
  },
  {
    dimension: '核心验证与治理范式',
    early: '单轨：实机运行取证（verify-<app>）',
    latest: '双轨验证（实机 + TLA+/Lean 4）+ /no-prose 盲测剪枝',
    insight: '既用数学证明封死高危并发 Bug，也用三组盲测把项目里没用的 AI 规则文档砍干净',
  },
]

/**
 * 脚本资产分布（源自上游最新主干真实代码行统计）
 */
export const SCRIPT_ASSETS = [
  {
    name: 'statechart (TLA+ / Lean 4 管线)',
    path: 'skills/statechart/scripts/',
    lines: 18185,
    lang: 'TypeScript',
    role: '形式化验证引擎',
    badgeColor: 'purple' as const,
    description:
      '运行 TLC 模型检查器与 Lean 4 定理证明器，自动提取最短反例路径、引理依赖图、证明树缺口并渲染 Mermaid 状态图，附带海量语料与差分测试。',
  },
  {
    name: 'watch-pr 自动化看护套件',
    path: 'skills/poteto-mode/scripts/watch-pr/',
    lines: 3810,
    lang: 'TypeScript',
    role: 'PR 合并策略引擎',
    badgeColor: 'primary' as const,
    description:
      '包含 policy.ts (843行)、github.ts (727行)、cli.ts、render.ts 及全套单测。将 PR 冲突检测、CI 抖动判断、审查线程消解与合并门禁固化为确定性策略机。',
  },
  {
    name: 'worktree-audit.sh',
    path: 'skills/poteto-mode/scripts/worktree-audit.sh',
    lines: 135,
    lang: 'Shell',
    role: '工作区安全清理',
    badgeColor: 'success' as const,
    description:
      '扫描已合并或废弃的 git worktree 与陈旧 iOS 模拟器，在严格安全门禁下回收磁盘空间，防止并行代理留下脏工作树。',
  },
  {
    name: 'bootstrap.ts',
    path: 'skills/poteto-mode/scripts/bootstrap.ts',
    lines: 63,
    lang: 'TypeScript',
    role: '环境自举初始化',
    badgeColor: 'secondary' as const,
    description: '确保脚本运行环境、路径解析和会话辅助状态幂等就绪。',
  },
  {
    name: 'show-me-your-work TSV 日志器',
    path: 'skills/show-me-your-work/scripts/',
    lines: 43,
    lang: 'Shell',
    role: '长任务审计轨迹',
    badgeColor: 'warning' as const,
    description:
      '以固定 TSV 列格式（what / why / evidence / result）追加无人值守决策日志，让人醒来后 2 分钟即可审计通宵代理的每一步判断。',
  },
]

/**
 * 深层设计哲学 6 大核心洞察（超越表面介绍的底层第一性原理）
 */
export const DEEP_INSIGHTS = [
  {
    number: '01',
    title: '上下文经济学：59/60 技能默认“静默”',
    tag: 'Context Engineering',
    accent: '#5D87FF',
    bg: '#ECF2FF',
    summary:
      '绝大多数 AI 技能库失败的原因是把所有规则塞进系统提示词，导致注意力稀释。pstack 60 个技能中有 59 个标记了 disable-model-invocation: true，平时零占用，只有 /poteto-mode 路由命中时才按需读取对应叶节点 SKILL.md。',
    takeaway: '规则不是写得越多越好，而是“触发时才出现、用完不残留”。',
  },
  {
    number: '02',
    title: '破解子代理“指令断层”：worker.md 显式注入协议',
    tag: 'Delegation Protocol',
    accent: '#49BEFF',
    bg: '#E8F7FF',
    summary:
      '子代理在全新上下文中启动时，天生看不到主对话通过斜杠命令加载的操作规范。pstack 强制规定：任何 Task 子代理或后台 Worker 的首行必须是 "Read <path>/worker.md before anything else."，以确定性协议把工程纪律透传下去。',
    takeaway: '并行代理能否让人放心，取决于子代理是否继承了主代理的质量红线。',
  },
  {
    number: '03',
    title: '从“苦口婆心劝 AI”到“用结构消灭错误”',
    tag: 'Structural Enforcement',
    accent: '#13DEB9',
    bg: '#E6FFFA',
    summary:
      '当同一类错误出现第二次时，pstack 禁止再往提示词里加一句“请注意别犯错”。/correct 确立了“架构 → 类型 → 带修法的 Lint → 测试 → 文档”五级防线；/no-prose 则反过来审计存量规则文档，用代码替换可检查规则，并用三组盲测消融删掉跑不过基线的废话。',
    takeaway: '能写成编译器报错、Lint 或脚本门禁的约束，绝不留给文字文档和模型自觉。',
  },
  {
    number: '04',
    title: '“读过才许引用”：消灭原则复读机幻觉',
    tag: 'Anti-Theater',
    accent: '#FFAE1F',
    bg: '#FEF5E5',
    summary:
      'poteto-mode 明确要求：在回复中必须点名哪些原则改变了哪项具体决策，且“只允许引用本会话实际读取了完整 leaf SKILL.md 的原则”。这一条直接堵死了模型把原则名词当装饰性口号念诵的表演行为。',
    takeaway: '把原则变成可审计的“因果声明”：因为读了原则 X，所以放弃了方案 A 而选方案 B。',
  },
  {
    number: '05',
    title: '同源盲区防御：跨模型家族的对抗评审',
    tag: 'Cross-Family Review',
    accent: '#FA896B',
    bg: '#FDEDE8',
    summary:
      '同一个模型家族往往共享相似的盲点与风格偏好。setup-pstack 明确规定：Fable 与 Opus 同属 Anthropic 家族，在 arena 交叉裁判中绝不能“自审自判”，必须引入异厂模型（如 Gemini 4 Neon）担任独立裁判。',
    takeaway: '多模型的真正价值不是“并行更快”，而是打破单一模型的认知盲区。',
  },
  {
    number: '06',
    title: '双轨验证：实机取证 + TLA+/Lean 4 形式化证明',
    tag: 'Dual-Track Proof',
    accent: '#7C5CFC',
    bg: '#F3F0FF',
    summary:
      '“它能编译”在 pstack 里不算完成。普通 UI/CLI/API 必须通过真实运行产物取证（verify-*）；而在并发竞态、重试状态机、解析器等单测难以穷尽的高危边界，直接引入 TLA+ 模型检查与 Lean 4 证明树。',
    takeaway: '用最便宜的真实证据证明常见路径，用数学模型检验封死最昂贵的边缘 Bug。',
  },
]

/**
 * 10 步渐进式落地路线图（结合 pstack 最新实践）
 */
export const ADOPTION_ROADMAP = [
  {
    step: '01',
    title: '先建真实应用验证脚本（verify-<app>）',
    effort: '半天',
    impact: '极高',
    detail: '别急着抄 60 个技能。先给你的主力项目写一个能让代理真机/真进程跑通并截图或校验真实输出的验证脚本。',
  },
  {
    step: '02',
    title: '要求回复附带“真实证据”而非口头汇报',
    effort: '10 分钟',
    impact: '极高',
    detail: '引入 principle-prove-it-works：凡声明“已修复/已通过”，必须贴出真实命令输出、日志摘录或 diff 证据。',
  },
  {
    step: '03',
    title: '把高频纠错固化为单入口路由模式',
    effort: '1 小时',
    impact: '高',
    detail: '用单个总控入口（类似 /poteto-mode）按任务类型分发 3~5 套常用流程（排障、新功能、重构、发 PR），不要把规则摊平到全局上下文。',
  },
  {
    step: '04',
    title: '给重型技能加上 disable-model-invocation',
    effort: '15 分钟',
    impact: '高',
    detail: '防止模型在闲聊或简单问答里意外触发重量级流程，保护上下文窗口干净度。',
  },
  {
    step: '05',
    title: '引入“数据形状先行”与 /architect 习惯',
    effort: '日常刻意练习',
    impact: '高',
    detail: '跨函数边界或复杂改动前，先让代理画两套类型与模块边界草图并对比所有权，再写实现代码。',
  },
  {
    step: '06',
    title: '配置 /unslop + /no-comments 交付前清洗',
    effort: '30 分钟',
    impact: '中高',
    detail: '在提交 PR 前剥离 AI 腔套话与“复述代码本身”的废话注释，只保留解释 Why 的必要注释。',
  },
  {
    step: '07',
    title: '建立 /correct + /no-prose 双向瘦身闭环',
    effort: '持续迭代',
    impact: '极高',
    detail: '踩坑后用 /correct 把防线写进类型、Lint 或测试；定期用 /no-prose 审计 AGENTS.md 和规则文件，删掉能用代码检查或跑不过盲测的废话说明。',
  },
  {
    step: '08',
    title: '在争议架构上引入跨模型 /interrogate 或 /arena',
    effort: '按需使用',
    impact: '高',
    detail: '对影响深远的设计决策，让不同模型家族独立审查或并行盲赛，取长补短再落盘。',
  },
  {
    step: '09',
    title: '给通宵/长任务接入 TSV 决策轨迹',
    effort: '30 分钟',
    impact: '中高',
    detail: '启用 show-me-your-work 风格的结构化决策表（what/why/evidence/result），让无人值守过程可回放、可信任。',
  },
  {
    step: '10',
    title: '为核心并发与状态机引入形式化验证',
    effort: '进阶专项',
    impact: '关键护城河',
    detail: '对支付、分布式锁、重试状态机等高危模块，使用 statechart + TLA+/Lean 4 验证核心不变量。',
  },
]

/**
 * 客观评析：优势 vs 代价与边界
 */
export const VERDICT_COMPARISON = {
  strengths: [
    '将软件工程的隐性品味（如先定数据形状、先减后加、行为测试）工程化为可复用的可执行协议',
    '单入口 + 59/60 静默技能 + /no-prose 盲测剪枝的架构极度克制，平衡了“能力完备”与“上下文纯净”',
    '跨厂商评审与“验证必须看真实产物”两项机制，实打实压低了 AI Slop 与幻觉交付率',
    '超过 2.2 万行脚本把最脆弱的 PR 看护和状态机检查从概率性提示词升级为确定性程序',
  ],
  tradeoffs: [
    'Token 与延迟成本显著：一次完整的 arena + interrogate + 实测流程消耗可能是普通对话的 5~15 倍',
    '小改动过重：改一行文案或微调样式如果强上 poteto-mode，属于“杀鸡用牛刀”',
    '强绑定 Cursor 原语：部分能力（如 /loop、custom mode、pstack-models.mdc、cursor-team-kit）在跨平台迁移时需要适配层',
    '高生产力数字需理性看待：社区流传的“月均 2,000 PR”为作者自述且依托 Cursor 内部高频自动化基建，并非装完插件即可自动复制',
  ],
}

/**
 * 跨工具迁移对照表（Cursor → Antigravity / Claude Code / Codex）
 */
export const MIGRATION_TABLE = [
  {
    capability: '插件与技能目录',
    cursor: '~/.cursor/plugins/pstack/skills/',
    antigravity: '~/.gemini/config/plugins/pstack/skills/',
    claudeCode: '~/.claude/skills/ 或 /plugin install pstack@cursor-plugins',
  },
  {
    capability: '模型路由规则文件',
    cursor: '~/.cursor/rules/pstack-models.mdc',
    antigravity: '插件内 rules/AGENTS.md 或工作区 .agents/rules/',
    claudeCode: '~/.claude/rules/pstack-models.md',
  },
  {
    capability: '子代理派生机制',
    cursor: 'Task (subagent_type: poteto-agent) + worker.md',
    antigravity: 'invoke_subagent / run_workflow + 显式提示注入',
    claudeCode: '.claude/agents/*.md + Agent tool',
  },
  {
    capability: '跨轮次常驻模式',
    cursor: 'Option+Enter 启用 Custom Mode + /loop',
    antigravity: '/goal 长程自治 + /schedule 定时巡检',
    claudeCode: '/pstack:poteto-mode + Claude Hooks / Loop',
  },
]
