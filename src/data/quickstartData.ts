/**
 * 双 Harness（Google Antigravity × Codex CLI）精简实操数据
 * 极致减字：每项只留 1 句核心信息 + 真实命令 + 真实输出
 */

export type HarnessId = 'antigravity' | 'codex'

export interface HarnessSpec {
  id: HarnessId
  name: string
  tagline: string
  badge: string
  color: string
  bg: string
  installCmd: string
  verifyInstallCmd: string
}

export const HARNESS_SPECS: Record<HarnessId, HarnessSpec> = {
  antigravity: {
    id: 'antigravity',
    name: 'Google Antigravity',
    tagline: '装为全局插件，自动加载 59 技能',
    badge: '全局插件',
    color: '#5D87FF',
    bg: '#ECF2FF',
    installCmd: `git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git /tmp/pstack-src
cd /tmp/pstack-src && git sparse-checkout set pstack
mkdir -p ~/.gemini/config/plugins/pstack
cp -R pstack/skills pstack/docs pstack/assets ~/.gemini/config/plugins/pstack/`,
    verifyInstallCmd: `ls ~/.gemini/config/plugins/pstack/skills | wc -l  # 输出 59`,
  },
  codex: {
    id: 'codex',
    name: 'Codex CLI',
    tagline: '挂进 ~/.codex/skills，终端直接开跑',
    badge: 'codex-cli 0.167+',
    color: '#02B3A9',
    bg: '#E6FFFA',
    installCmd: `git clone --depth 1 --filter=blob:none --sparse https://github.com/cursor/plugins.git /tmp/pstack-src
cd /tmp/pstack-src && git sparse-checkout set pstack/skills
mkdir -p ~/.codex/skills
cp -R pstack/skills/poteto-mode pstack/skills/unslop pstack/skills/principle-* ~/.codex/skills/`,
    verifyInstallCmd: `codex --version && ls ~/.codex/skills | grep principle- | wc -l  # 输出 24`,
  },
}

export interface PlainIngredient {
  id: string
  label: string
  fragment: string
  missingRisk: string
}

export const PLAIN_PROMPT_PARTS: PlainIngredient[] = [
  {
    id: 'what',
    label: '哪里坏了',
    fragment: '删除已完成待办后，完成率显示 150%。',
    missingRisk: '没说具体现象，AI 只能盲猜。',
  },
  {
    id: 'where',
    label: '复现入口',
    fragment: '运行 node verify.mjs 可稳定复现。',
    missingRisk: 'AI 可能自写假测试糊弄。',
  },
  {
    id: 'order',
    label: '先后顺序',
    fragment: '先复现报错，再找根因修复。',
    missingRisk: 'AI 容易没复现就直接乱改。',
  },
  {
    id: 'done',
    label: '修好标准',
    fragment: '修好后 node verify.mjs 输出 total=2, done=1, rate=50%。',
    missingRisk: '没有硬标准，改个大概就收工。',
  },
  {
    id: 'proof',
    label: '验收证据',
    fragment: '贴出修前修后真实输出和 diff。',
    missingRisk: 'AI 只回“已修复”，没真跑过。',
  },
]

export const REAL_BEFORE_TERMINAL = `$ node verify.mjs
实测输出: {"total":2,"done":3,"rate":150}
AssertionError: 期望 done=1，实际=3`

export const REAL_AFTER_TERMINAL = `$ node verify.mjs
实测输出: {"total":2,"done":1,"rate":50}
PASS: 删除已完成任务后统计完全准确`

export const REAL_GIT_DIFF = `--- a/todoState.js
+++ b/todoState.js
@@ -1,20 +1,17 @@
 export function createTodoStore(initialItems) {
   let items = initialItems.map((x) => ({ ...x }))
-  let doneCount = items.filter((x) => x.done).length
   return {
     toggle(id) {
       const t = items.find((x) => x.id === id)
       if (!t) return
       t.done = !t.done
-      doneCount += t.done ? 1 : -1
     },
     remove(id) { items = items.filter((x) => x.id !== id) },
     getStats() {
       const total = items.length
-      return { total, done: doneCount, rate: total ? Math.round((doneCount / total) * 100) : 0 }
+      const done = items.filter((x) => x.done).length
+      return { total, done, rate: total ? Math.round((done / total) * 100) : 0 }
     },
   }
 }`

export interface PlainRescueItem {
  id: string
  situation: string
  sayThis: string
  result: string
}

export const PLAIN_RESCUE_LIST: PlainRescueItem[] = [
  {
    id: 'bro',
    situation: '术语太绕看不懂',
    sayThis: '/bro',
    result: '把上一条回复改成纯大白话。',
  },
  {
    id: 'prove',
    situation: '嘴上说修好但没实测',
    sayThis: '按 Prove It Works 跑一遍 node verify.mjs，贴真实输出。',
    result: '强制跑真命令交证据。',
  },
  {
    id: 'help',
    situation: '不知选哪个技能',
    sayThis: '/poteto-help 提交前想让 AI 狠狠挑刺，该发哪句？',
    result: '给现成指令，不乱烧额度。',
  },
  {
    id: 'restate',
    situation: '怕 AI 理解偏了',
    sayThis: '/in-your-own-words 先复述我的目标，别改代码。',
    result: '10 秒对齐，防住返工。',
  },
]

export const QUICKSTART_STEPS = [
  { id: 1, shortTitle: '装进工具' },
  { id: 2, shortTitle: '看真报错' },
  { id: 3, shortTitle: '发人话指令' },
  { id: 4, shortTitle: '看前后对比' },
  { id: 5, shortTitle: '4 句救场' },
] as const

/**
 * 4 张由 Codex CLI 生成的手绘白板涂鸦概念图（极简 1 标题 + 1 短句）
 */
export const DOODLE_CONCEPTS = [
  {
    id: 'toolbox',
    image: './images/doodle-toolbox.jpg',
    title: '平时盖着工具箱，按需拿取',
    plainDesc: '58/59 技能默认静默，不占 AI 脑容量。',
    targetSection: 'architecture' as const,
  },
  {
    id: 'dispatcher',
    image: './images/doodle-dispatcher.jpg',
    title: '只对总管说话，自动选路线',
    plainDesc: '敲 /poteto-mode 说清目标，22 套流程自动匹配。',
    targetSection: 'playbooks' as const,
  },
  {
    id: 'reviewers',
    image: './images/doodle-reviewers.jpg',
    title: '三个不同大师互相挑刺',
    plainDesc: '三家不同模型交叉找错，只认跑出来的实锤。',
    targetSection: 'models' as const,
  },
  {
    id: 'proof',
    image: './images/doodle-proof.jpg',
    title: '不听嘴上修好，拍照交差',
    plainDesc: '先复现红灯，修完跑出绿灯证据才算完。',
    targetSection: 'verification' as const,
  },
]
