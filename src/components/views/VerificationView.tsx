import { DefenseLadderDiagram } from '../diagrams/DefenseLadderDiagram'
import { DualTrackVerification } from '../diagrams/DualTrackVerification'
import { PlainEnglishIntro } from '../layout/PlainEnglishIntro'
import { SCRIPT_ASSETS } from '../../data/pstackData'
import { Code2 } from 'lucide-react'

const BADGE_STYLE_MAP = {
  purple: 'bg-[#F3F0FF] text-[#7C5CFC]',
  primary: 'bg-[#ECF2FF] text-[#5D87FF]',
  success: 'bg-[#E6FFFA] text-[#02B3A9]',
  secondary: 'bg-[#E8F7FF] text-[#23AFDB]',
  warning: 'bg-[#FEF5E5] text-[#D98200]',
}

interface VerificationViewProps {
  onGoQuickstart?: () => void
}

/**
 * 双轨验证与结构化防御专题页
 */
export function VerificationView({ onGoQuickstart }: VerificationViewProps) {
  const totalLines = SCRIPT_ASSETS.reduce((acc, s) => acc + s.lines, 0)

  return (
    <div className="space-y-6 animate-fade-up">
      <PlainEnglishIntro
        headline="一句话看懂：常规功能跑真机，高危并发跑数学证明，同类错直接写进脚本。"
        onGoQuickstart={onGoQuickstart}
      />
      <DualTrackVerification />
      <DefenseLadderDiagram />

      {/* 22,236 行代码化门禁资产清单 */}
      <div className="modernize-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2 text-[#5D87FF] font-bold text-[13px]">
              <Code2 className="w-4 h-4" />
              把脆弱的提示词升级为确定性可执行代码
            </div>
            <h3 className="text-[19px] font-bold text-[#2A3547] mt-1">
              v0.15.50 真实脚本资产全景（总计 {totalLines.toLocaleString()} 行）
            </h3>
          </div>
          <span className="text-[12px] font-mono font-semibold px-3 py-1 rounded-full bg-[#F3F0FF] text-[#7C5CFC]">
            81.8% 投入在 TLA+/Lean 4 形式化验证
          </span>
        </div>

        {/* 比例分布可视化横条 */}
        <div className="mb-5">
          <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#F2F6FA]">
            <div style={{ width: '81.8%' }} className="bg-[#7C5CFC]" title="statechart: 18,185 行" />
            <div style={{ width: '17.1%' }} className="bg-[#5D87FF]" title="watch-pr: 3,810 行" />
            <div style={{ width: '1.1%' }} className="bg-[#13DEB9]" title="其余辅助脚本: 241 行" />
          </div>
          <div className="flex flex-wrap gap-4 mt-2 text-[12px] text-[#5A6A85]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C5CFC]" />
              statechart 形式化管线 (18,185 行 · 81.8%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5D87FF]" />
              watch-pr 看护策略机 (3,810 行 · 17.1%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#13DEB9]" />
              worktree / bootstrap / TSV 日志 (241 行 · 1.1%)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EAEFF4] text-[12px] font-semibold text-[#5A6A85]">
                <th className="py-3 pr-4">脚本模块</th>
                <th className="py-3 px-3">核心定位</th>
                <th className="py-3 px-3">源码路径</th>
                <th className="py-3 px-3 text-right">代码行数</th>
                <th className="py-3 pl-4">解决的工程难题</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEFF4] text-[13px]">
              {SCRIPT_ASSETS.map((s) => (
                <tr key={s.name} className="hover:bg-[#F6F9FC] align-top">
                  <td className="py-3.5 pr-4 font-bold text-[#2A3547] whitespace-nowrap">{s.name}</td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${BADGE_STYLE_MAP[s.badgeColor]}`}
                    >
                      {s.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11.5px] text-[#5A6A85] whitespace-nowrap">
                    {s.path}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-[#2A3547] tabular-nums">
                    {s.lines.toLocaleString()}
                  </td>
                  <td className="py-3.5 pl-4 text-[#475569] leading-relaxed">{s.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
