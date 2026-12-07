/**
 * 图 6：Prompt → 合并 PR 端到端生命周期与质量门禁流水线图
 */
export function LifecyclePipeline() {
  const stages = [
    {
      num: '01',
      title: '短提示 + 验收条件',
      skill: '/poteto-mode',
      desc: '首条消息复述目标与最小变更范围',
      color: '#3354f4',
      bg: '#e9efff',
    },
    {
      num: '02',
      title: '数据形状与边界定型',
      skill: '/architect · /arena',
      desc: '先定类型与状态归属，争议走三路盲赛',
      color: '#49BEFF',
      bg: '#E8F7FF',
    },
    {
      num: '03',
      title: '小步可验证实现',
      skill: 'worker.md · /swarm',
      desc: '隔离工作区并行推进，先减后加',
      color: '#02B3A9',
      bg: '#E6FFFA',
    },
    {
      num: '04',
      title: '反 Slop 与对抗审查',
      skill: '/unslop · /no-comments · /interrogate',
      desc: '清理废注释与 AI 腔，三族红队实证挑刺',
      color: '#FFAE1F',
      bg: '#FEF5E5',
    },
    {
      num: '05',
      title: '双轨验证 + 有序合入',
      skill: 'verify-* · statechart · watch-pr',
      desc: '真机/形式化证明后，自底向上安全合入',
      color: '#4b39c6',
      bg: '#ece8ff',
    },
  ]

  return (
    <div className="modernize-card p-6">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#3354f4] bg-[#e9efff] px-2.5 py-1 rounded-full">
          端到端流程 · 理解图 06
        </span>
        <h3 className="text-[20px] font-bold text-[#151633] mt-2">
          从一条 Prompt 到绿灯合并 PR 的质量门禁流水线
        </h3>
        <p className="text-[13.5px] text-[#4c506b] mt-0.5">
          五道硬门禁层层拦截 AI Slop，确保最终落盘的每一行代码都更少、更稳、更易读
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 relative">
        {stages.map((st, idx) => (
          <div key={st.num} className="relative flex flex-col">
            <div
              className="rounded-xl border p-4 h-full bg-white flex flex-col justify-between transition-all hover:-translate-y-0.5"
              style={{ borderColor: `${st.color}44` }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className="w-7 h-7 rounded-lg text-[12px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: st.color }}
                  >
                    {st.num}
                  </span>
                  {idx < stages.length - 1 && (
                    <span className="hidden md:inline text-[14px] text-[#CBD5E1] font-bold">→</span>
                  )}
                </div>
                <h4 className="text-[14.5px] font-bold text-[#151633] leading-snug">{st.title}</h4>
                <p className="text-[12.5px] text-[#4c506b] mt-1.5 leading-relaxed">{st.desc}</p>
              </div>
              <div
                className="mt-3 pt-2.5 border-t border-[#e4e7f6] text-[11px] font-mono font-semibold truncate"
                style={{ color: st.color }}
                title={st.skill}
              >
                {st.skill}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
