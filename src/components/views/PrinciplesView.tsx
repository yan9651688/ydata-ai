import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { PRINCIPLE_PILLAR_META, PRINCIPLES } from '../../data/skillsCatalog'
import type { PrinciplePillar } from '../../types'

const PILLARS: ('all' | PrinciplePillar)[] = [
  'all',
  'core',
  'architecture',
  'verification',
  'delegation',
  'meta',
]

/**
 * 24 条工程原则矩阵（5 大象限 + 正反例对照）
 */
export function PrinciplesView() {
  const [pillar, setPillar] = useState<'all' | PrinciplePillar>('all')

  const list =
    pillar === 'all' ? PRINCIPLES : PRINCIPLES.filter((p) => p.pillar === pillar)

  return (
    <div className="space-y-6 animate-fade-up">
      {/* 顶部硬规说明卡 */}
      <div className="modernize-card p-6 bg-gradient-to-r from-[#FEF5E5]/70 via-white to-[#e9efff]/70 border border-[#FFAE1F]/25">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-block text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF5E5] text-[#B87300]">
              反表演式原则机制（Anti-Theater）
            </span>
            <h2 className="text-[21px] font-bold text-[#151633] mt-2">
              24 条工程原则，每条都是独立的叶节点 SKILL.md
            </h2>
            <p className="text-[13.5px] text-[#475569] mt-1 leading-relaxed">
              <code className="font-mono text-[#3354f4]">/poteto-mode</code> 规定了一条极度反直觉但高效的铁律：
              <strong>“只允许引用你在本次会话里真正读完叶节点 SKILL.md 的原则，并点明它具体改变了哪一项决策。”</strong>
              这把原则从空洞的“口头禅”变成了可追踪的因果决策审计链。
            </p>
          </div>
          <div className="grid grid-cols-5 gap-2 text-center shrink-0">
            {(['core', 'architecture', 'verification', 'delegation', 'meta'] as PrinciplePillar[]).map(
              (key) => {
                const meta = PRINCIPLE_PILLAR_META[key]
                const n = PRINCIPLES.filter((p) => p.pillar === key).length
                return (
                  <div
                    key={key}
                    className="rounded-xl px-3 py-2 border"
                    style={{ backgroundColor: meta.bg, borderColor: `${meta.color}33` }}
                  >
                    <div className="text-[18px] font-extrabold tabular-nums" style={{ color: meta.color }}>
                      {n}
                    </div>
                    <div className="text-[11px] font-semibold text-[#151633] whitespace-nowrap">
                      {meta.label}
                    </div>
                  </div>
                )
              },
            )}
          </div>
        </div>
      </div>

      {/* 象限筛选条 */}
      <div className="flex flex-wrap gap-2">
        {PILLARS.map((key) => {
          const isActive = pillar === key
          const label =
            key === 'all'
              ? `全部原则 (${PRINCIPLES.length})`
              : `${PRINCIPLE_PILLAR_META[key].label} (${PRINCIPLES.filter((p) => p.pillar === key).length})`
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPillar(key)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#3354f4] text-white shadow-[0_4px_12px_rgba(93,135,255,0.28)]'
                  : 'bg-white text-[#4c506b] border border-[#e4e7f6] hover:border-[#3354f4]'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* 原则卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {list.map((p) => {
          const meta = PRINCIPLE_PILLAR_META[p.pillar]
          return (
            <div key={p.id} className="modernize-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: meta.bg, color: meta.color }}
                  >
                    {meta.label} · {meta.enLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#686d8a]">/{p.skillId}</span>
                </div>

                <h3 className="text-[16.5px] font-bold text-[#151633]">{p.zhTitle}</h3>
                <div className="text-[12px] font-mono text-[#3354f4] mt-0.5">{p.enTitle}</div>

                <div className="mt-3 text-[12.5px] text-[#4c506b] bg-[#f7f8ff] px-3 py-2 rounded-lg border border-[#e4e7f6]">
                  <strong className="text-[#151633]">触发时机：</strong>
                  {p.whenToApply}
                </div>

                <p className="text-[13.5px] text-[#151633] mt-3 leading-relaxed font-medium">
                  {p.coreRule}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[#e4e7f6] text-[12px]">
                <div className="rounded-lg bg-[#FDEDE8]/65 p-2.5">
                  <div className="flex items-center gap-1 font-bold text-[#D95334] mb-1">
                    <XCircle className="w-3.5 h-3.5" /> 常见反例
                  </div>
                  <p className="text-[#5A342B] leading-relaxed">{p.antiPattern}</p>
                </div>
                <div className="rounded-lg bg-[#E6FFFA]/75 p-2.5">
                  <div className="flex items-center gap-1 font-bold text-[#027A74] mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> pstack 正解
                  </div>
                  <p className="text-[#164E4A] leading-relaxed">{p.goodPractice}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
