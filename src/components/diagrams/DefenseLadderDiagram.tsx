import { useState } from 'react'

interface DefenseLevel {
  level: number
  title: string
  enTitle: string
  reliability: string
  color: string
  bg: string
  widthPct: number
  summary: string
  example: string
}

const DEFENSE_LEVELS: DefenseLevel[] = [
  {
    level: 1,
    title: '第一优先 · 架构与边界重构',
    enTitle: 'Architecture',
    reliability: '从物理上彻底消除错误发生可能（100%）',
    color: '#3354f4',
    bg: '#e9efff',
    widthPct: 100,
    summary: '把容易误用的多步接口或共享状态改造成“只有一个合法用法”的架构形态。',
    example: '多代理共享同一工作目录易写脏 → 改为独立 git worktree（Separate Before Serializing）。',
  },
  {
    level: 2,
    title: '第二优先 · 静态类型系统约束',
    enTitle: 'Type System',
    reliability: '编译期零成本实时阻断（~95%）',
    color: '#49BEFF',
    bg: '#E8F7FF',
    widthPct: 92,
    summary: '让非法状态在类型系统里根本无法构造，使用 Branded Type 与穷尽联合分支。',
    example: '把“注释写着 // id 不能是 raw string”升级为 `ValidatedUserId` 品牌类型。',
  },
  {
    level: 3,
    title: '第三优先 · 带修复指引的 Lint / 脚本门禁',
    enTitle: 'Actionable Lint',
    reliability: '提交前确定性阻断并教代理怎么改（~85%）',
    color: '#02B3A9',
    bg: '#E6FFFA',
    widthPct: 84,
    summary: '报错信息本身必须直接写出正确改法，让代理看到 Lint 报错就能一次修好。',
    example: '自定义 ESLint 报错：“禁止直接调用 fetch，请改用 src/net/typedFetch.ts”。',
  },
  {
    level: 4,
    title: '第四优先 · 行为回归测试',
    enTitle: 'Behavioral Test',
    reliability: '运行期证明历史错例必挂（~75%）',
    color: '#FFAE1F',
    bg: '#FEF5E5',
    widthPct: 76,
    summary: '按 /correct 铁律，每新增一条检查都必须先在真实历史失误上证明它“确实会报错”。',
    example: '针对过往 PR 发生的 750ms 滚动漂移写一条端到端回归断言。',
  },
  {
    level: 5,
    title: '最后手段 · 写入文档 / 提示词说明',
    enTitle: 'Docs (Last Resort)',
    reliability: '最脆弱、最容易被上下文稀释（<40%）',
    color: '#FA896B',
    bg: '#FDEDE8',
    widthPct: 68,
    summary: '只有前四级都无法表达的品味或主观规范，才允许以精简文档形式写入 SKILL.md。',
    example: '在 AGENTS.md 里加粗三遍“请一定记得做 X”永远是下策。',
  },
]

/**
 * 图 4：/correct 五级“结构消灭错误”防御阶梯交互图
 */
export function DefenseLadderDiagram() {
  const [selected, setSelected] = useState<number>(1)
  const active = DEFENSE_LEVELS.find((d) => d.level === selected) ?? DEFENSE_LEVELS[0]

  return (
    <div className="modernize-card p-6">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#FFAE1F] bg-[#FEF5E5] px-2.5 py-1 rounded-full">
          核心理解图 04
        </span>
        <h3 className="text-[20px] font-bold text-[#151633] mt-2">
          五级“结构消灭错误”防御阶梯（/correct）
        </h3>
        <p className="text-[13.5px] text-[#4c506b] mt-0.5">
          当同一失误第二次出现时，pstack 禁止继续往提示词堆文字，而是沿此阶梯从上至下将其永久封死
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* 左侧阶梯交互条 */}
        <div className="xl:col-span-7 space-y-2.5">
          {DEFENSE_LEVELS.map((item) => {
            const isSel = item.level === selected
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => setSelected(item.level)}
                className="w-full text-left group cursor-pointer"
              >
                <div
                  className={`rounded-xl px-4 py-3 border transition-all flex items-center justify-between gap-3 ${
                    isSel ? 'shadow-[0_8px_20px_rgba(93,135,255,0.14)] scale-[1.01]' : 'hover:opacity-95'
                  }`}
                  style={{
                    width: `${item.widthPct}%`,
                    minWidth: '280px',
                    backgroundColor: isSel ? '#FFFFFF' : item.bg,
                    borderColor: isSel ? item.color : `${item.color}44`,
                    borderWidth: isSel ? '2px' : '1px',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg text-white text-[12px] font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: item.color }}
                    >
                      L{item.level}
                    </span>
                    <div className="truncate">
                      <div className="text-[13.5px] font-bold text-[#151633] truncate">{item.title}</div>
                      <div className="text-[11px] font-mono text-[#4c506b]">{item.enTitle}</div>
                    </div>
                  </div>
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0 hidden sm:inline-block"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    优先级 #{item.level}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        {/* 右侧细节卡 */}
        <div className="xl:col-span-5 rounded-xl border border-[#e4e7f6] bg-[#FAFBFD] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span
              className="px-2.5 py-1 rounded-lg text-white text-[12px] font-bold"
              style={{ backgroundColor: active.color }}
            >
              Level {active.level}
            </span>
            <h4 className="text-[16px] font-bold text-[#151633]">{active.title}</h4>
          </div>

          <div
            className="text-[12.5px] font-semibold px-3 py-2 rounded-lg"
            style={{ backgroundColor: active.bg, color: active.color }}
          >
            防御强度：{active.reliability}
          </div>

          <p className="text-[13.5px] text-[#151633] leading-relaxed">{active.summary}</p>

          <div className="bg-white rounded-lg border border-[#e4e7f6] p-3.5">
            <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#4c506b]">
              工程落地示例
            </div>
            <p className="text-[13px] text-[#151633] mt-1 leading-relaxed">{active.example}</p>
          </div>

          <div className="text-[12px] text-[#4c506b] pt-2 border-t border-[#e4e7f6]">
            <strong className="text-[#151633]">/correct 验收硬规：</strong>
            任何新建检查都必须在至少一个真实历史失误上先跑出失败，证明它不是“永远绿灯的心理安慰测试”。
          </div>
        </div>
      </div>
    </div>
  )
}
