import { useState } from 'react'
import { Check, CheckCircle2, Copy, Scale, ThumbsDown, ThumbsUp, XCircle } from 'lucide-react'
import { ADOPTION_ROADMAP, MIGRATION_TABLE, VERDICT_COMPARISON } from '../../data/pstackData'

const PROMPT_COMPARE = [
  {
    id: 'bug',
    title: '场景 1 · 排查隐蔽前端缺陷',
    bad: '帮我看看这个滚动组件为什么有时候会乱动，修一下，最好顺便用 architect、tdd 和 interrogate 检查一下，然后帮我写个 PR。',
    badWhy: '手写一串技能清单容易打乱 Playbook 步骤；既没有描述复现特征，也没给验收证据标准。',
    good: '/poteto-mode 这个 PR 有个细微 Bug：页面空闲时每 750ms 滚动位置就会轻微漂移。先在真实浏览器里复现它，找到第一根因再修，最后贴出修前/修后的运行态观测证据。',
    goodWhy: '只写清：症状特征 + 验收顺序（先复现→根因→实测证据），路由和门禁全交给 /poteto-mode。',
  },
  {
    id: 'overnight',
    title: '场景 2 · 通宵无人值守合栈',
    bad: '我先睡了，你用 /loop 跑 6 个小时，尽量多修点东西，天亮我看看。',
    badWhy: '以“跑够时长”而非“可判定通过条件”作为终止条件，往往跑了一夜原地打转或留下不可信脏提交。',
    good: '/poteto-mode 我去睡觉了。把当前 3 个 Stacked PR 推进到全部 CI 绿灯并自底向上合入；遇 CI 偶发抖动重跑确认；每步决策记入 TSV 日志，任何不可逆失败立即止损挂起并留晨间简报。',
    goodWhy: '明确终态判据、安全止损红线与审计载体（TSV 日志），让人类醒来 2 分钟敢验收。',
  },
  {
    id: 'arch',
    title: '场景 3 · 跨模块新功能设计',
    bad: '给后端加个分布式限流器，直接帮我把代码全写出来吧。',
    badWhy: '没有先约束数据形状和设计空间探索，模型直接一头扎进实现，往往锁死糟糕抽象。',
    good: '/poteto-mode 新增租户级令牌桶限流。先用 /architect 给出 2 套数据结构与状态归属草图，再评估并发竞态是否需要 TLA+ 不变量检查；验收标准为突发 200 RPS 压测下误差 < 2%。',
    goodWhy: '先定形状、明确高危边界检查与量化验收红线，真正做到“先挖深、再走快”。',
  },
]

/**
 * 提示词实验室、10 步落地路线图、客观利弊评析与多平台迁移对照
 */
export function PracticeGuideView() {
  const [promptIdx, setPromptIdx] = useState(0)
  const [copiedGood, setCopiedGood] = useState(false)
  const activeCase = PROMPT_COMPARE[promptIdx]

  const copyGoodPrompt = () => {
    navigator.clipboard?.writeText(activeCase.good)
    setCopiedGood(true)
    setTimeout(() => setCopiedGood(false), 1600)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. 提示词实验室：Bad vs Good 对比 */}
      <div className="modernize-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="inline-block text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#e9efff] text-[#3354f4]">
              提示词实验室（她怎样驱动 pstack）
            </span>
            <h2 className="text-[20px] font-bold text-[#151633] mt-1.5">
              高杠杆 Prompt 的 5 个要素：目标 + 验收标准 + 所需证据 + 已知上下文 + 硬约束
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {PROMPT_COMPARE.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setPromptIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  promptIdx === idx
                    ? 'bg-[#3354f4] text-white'
                    : 'bg-[#eceef9] text-[#4c506b] hover:bg-[#e9efff] hover:text-[#3354f4]'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Bad */}
          <div className="rounded-xl border border-[#FA896B]/35 bg-[#FFFDFC] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[#D95334] font-bold text-[13.5px] mb-2.5">
                <XCircle className="w-4 h-4" />
                低效写法（容易诱发 AI Slop）
              </div>
              <div className="rounded-lg bg-[#FDEDE8]/65 p-3.5 text-[13.5px] text-[#5A2D22] leading-relaxed font-mono">
                {activeCase.bad}
              </div>
            </div>
            <p className="text-[12.5px] text-[#7A3524] mt-3 pt-3 border-t border-[#FA896B]/20 leading-relaxed">
              <strong>问题所在：</strong>
              {activeCase.badWhy}
            </p>
          </div>

          {/* Good */}
          <div className="rounded-xl border border-[#13DEB9]/45 bg-[#FAFFFE] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="flex items-center gap-1.5 text-[#027A74] font-bold text-[13.5px]">
                  <CheckCircle2 className="w-4 h-4" />
                  pstack 最佳实践写法
                </span>
                <button
                  type="button"
                  onClick={copyGoodPrompt}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#02B3A9] hover:text-[#027A74] cursor-pointer"
                >
                  {copiedGood ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedGood ? '已复制' : '复制模板'}
                </button>
              </div>
              <div className="rounded-lg bg-[#151633] text-[#E6FFFA] p-3.5 text-[13px] leading-relaxed font-mono">
                {activeCase.good}
              </div>
            </div>
            <p className="text-[12.5px] text-[#164E4A] mt-3 pt-3 border-t border-[#13DEB9]/25 leading-relaxed">
              <strong>高明之处：</strong>
              {activeCase.goodWhy}
            </p>
          </div>
        </div>
      </div>

      {/* 2. 10 步渐进落地路线图 */}
      <div className="modernize-card p-6">
        <div className="mb-5">
          <h3 className="text-[19px] font-bold text-[#151633]">
            别一口气照抄 60 个技能：推荐 10 步渐进式落地路线
          </h3>
          <p className="text-[13px] text-[#4c506b] mt-1">
            从投资回报比最高的“真实应用验证脚本”起步，逐步长出贴合自己团队的工程护城河。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {ADOPTION_ROADMAP.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#e4e7f6] bg-white p-4 hover:border-[#3354f4]/40 transition-colors flex items-start gap-3.5"
            >
              <span className="w-9 h-9 rounded-xl bg-[#e9efff] text-[#3354f4] font-mono text-[13px] font-extrabold flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[14.5px] font-bold text-[#151633]">{item.title}</h4>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-full bg-[#eceef9] text-[#4c506b]">
                      耗时 {item.effort}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E6FFFA] text-[#027A74] font-semibold">
                      收益 {item.impact}
                    </span>
                  </div>
                </div>
                <p className="text-[12.5px] text-[#4c506b] mt-1.5 leading-relaxed">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. 客观评析：优势 vs 代价 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="modernize-card p-6">
          <div className="flex items-center gap-2 text-[#02B3A9] font-bold text-[15px] mb-3.5">
            <ThumbsUp className="w-4 h-4" />
            最值得借鉴的硬核优势
          </div>
          <ul className="space-y-3 text-[13.5px] text-[#151633]">
            {VERDICT_COMPARISON.strengths.map((s) => (
              <li key={s} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-2 h-2 rounded-full bg-[#13DEB9] mt-2 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="modernize-card p-6">
          <div className="flex items-center gap-2 text-[#FA896B] font-bold text-[15px] mb-3.5">
            <ThumbsDown className="w-4 h-4" />
            清醒认识代价与适用边界
          </div>
          <ul className="space-y-3 text-[13.5px] text-[#151633]">
            {VERDICT_COMPARISON.tradeoffs.map((t) => (
              <li key={t} className="flex items-start gap-2.5 leading-relaxed">
                <span className="w-2 h-2 rounded-full bg-[#FA896B] mt-2 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. 跨工具迁移对照表 */}
      <div className="modernize-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-5 h-5 text-[#3354f4]" />
          <h3 className="text-[18px] font-bold text-[#151633]">
            跨工具迁移对照：Cursor ↔ Antigravity ↔ Claude Code
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e4e7f6] text-[12px] font-semibold text-[#4c506b]">
                <th className="py-3 pr-4">核心机制</th>
                <th className="py-3 px-3">Cursor 原生</th>
                <th className="py-3 px-3">Google Antigravity</th>
                <th className="py-3 pl-3">Claude Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e7f6] text-[12.5px]">
              {MIGRATION_TABLE.map((row) => (
                <tr key={row.capability} className="hover:bg-[#f5f6fe]">
                  <td className="py-3.5 pr-4 font-bold text-[#151633] whitespace-nowrap">
                    {row.capability}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[#4c506b]">{row.cursor}</td>
                  <td className="py-3.5 px-3 font-mono text-[#3354f4] font-medium">
                    {row.antigravity}
                  </td>
                  <td className="py-3.5 pl-3 font-mono text-[#475569]">{row.claudeCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
