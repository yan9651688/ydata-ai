/**
 * 图 5：双轨验证闭环图（实机行为轨道 verify-<app> + 形式化证明轨道 statechart TLA+/Lean 4）
 */
export function DualTrackVerification() {
  return (
    <div className="modernize-card p-6">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#4b39c6] bg-[#ece8ff] px-2.5 py-1 rounded-full">
          核心架构 · 理解图 05
        </span>
        <h3 className="text-[20px] font-bold text-[#151633] mt-2">
          双轨验证体系：实机行为取证 × TLA+/Lean 4 形式化证明
        </h3>
        <p className="text-[13.5px] text-[#4c506b] mt-0.5">
          为什么 pstack 的脚本代码量从 ~7,000 行跃升至 22,236 行？其中 18,185 行专门用于构建形式化验证与状态图可视化管线
        </p>
      </div>

      <div className="rounded-xl border border-[#e4e7f6] bg-[#FAFBFD] p-4 overflow-x-auto">
        <svg viewBox="0 0 880 310" className="w-full min-w-[680px] h-auto">
          <defs>
            <marker id="arrVerify" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
            </marker>
          </defs>

          {/* 入口节点：代码变更 */}
          <rect x="16" y="112" width="128" height="84" rx="12" fill="#e9efff" stroke="#3354f4" strokeWidth="2" />
          <text x="80" y="144" textAnchor="middle" className="fill-[#151633] text-[13px] font-bold">代码变更 / PR</text>
          <text x="80" y="164" textAnchor="middle" className="fill-[#3354f4] text-[11px]">“能编译”不算完成</text>
          <text x="80" y="182" textAnchor="middle" className="fill-[#4c506b] text-[10px]">按风险分流双轨</text>

          {/* 分流线 */}
          <path d="M 144 138 C 180 138, 180 72, 222 72" fill="none" stroke="#13DEB9" strokeWidth="2.2" strokeDasharray="5 4" className="animate-dash-flow" markerEnd="url(#arrVerify)" />
          <path d="M 144 170 C 180 170, 180 236, 222 236" fill="none" stroke="#4b39c6" strokeWidth="2.2" strokeDasharray="5 4" className="animate-dash-flow" markerEnd="url(#arrVerify)" />

          {/* 上轨道：实机行为验证轨道 */}
          <rect x="226" y="18" width="464" height="114" rx="14" fill="#FFFFFF" stroke="#13DEB9" strokeWidth="1.8" />
          <rect x="226" y="18" width="464" height="28" rx="14" fill="#E6FFFA" />
          <rect x="226" y="34" width="464" height="12" fill="#E6FFFA" />
          <text x="242" y="37" className="fill-[#027A74] text-[12px] font-bold">
            轨道 A · 真实应用行为验证（UI / CLI / API 常规路径）
          </text>

          {[
            { x: 242, title: 'create-verification', sub: '生成项目 verify-* 技能' },
            { x: 394, title: '真机/真进程驱动', sub: '截图 · 真实响应 · 日志' },
            { x: 546, title: 'maintain-verification', sub: '定期巡检防脚本腐化' },
          ].map((b, i) => (
            <g key={b.title}>
              <rect x={b.x} y="58" width="132" height="60" rx="8" fill="#f7f8ff" stroke="#13DEB9" strokeOpacity="0.45" />
              <text x={b.x + 66} y="82" textAnchor="middle" className="fill-[#151633] text-[11px] font-bold">{b.title}</text>
              <text x={b.x + 66} y="102" textAnchor="middle" className="fill-[#4c506b] text-[10px]">{b.sub}</text>
              {i < 2 && <line x1={b.x + 132} y1="88" x2={b.x + 150} y2="88" stroke="#13DEB9" strokeWidth="1.8" markerEnd="url(#arrVerify)" />}
            </g>
          ))}

          {/* 下轨道：形式化验证轨道 */}
          <rect x="226" y="162" width="464" height="130" rx="14" fill="#FFFFFF" stroke="#4b39c6" strokeWidth="1.8" />
          <rect x="226" y="162" width="464" height="28" rx="14" fill="#ece8ff" />
          <rect x="226" y="178" width="464" height="12" fill="#ece8ff" />
          <text x="242" y="181" className="fill-[#5B3FD9] text-[12px] font-bold">
            轨道 B · 形式化数学验证（并发竞态 · 状态机 · 重试协议 · 解析器）
          </text>

          {[
            { x: 242, title: 'create-formal-verify', sub: '识别高危不变量建模' },
            { x: 394, title: 'statechart (18.1k行)', sub: 'TLC / Lean 4 → Mermaid' },
            { x: 546, title: 'maintain-formal-verify', sub: '区分模型漂移 vs 真Bug' },
          ].map((b, i) => (
            <g key={b.title}>
              <rect x={b.x} y="202" width="132" height="74" rx="8" fill="#FAF8FF" stroke="#4b39c6" strokeOpacity="0.45" />
              <text x={b.x + 66} y="228" textAnchor="middle" className="fill-[#151633] text-[11px] font-bold">{b.title}</text>
              <text x={b.x + 66} y="248" textAnchor="middle" className="fill-[#4c506b] text-[10px]">{b.sub}</text>
              {i === 1 && (
                <text x={b.x + 66} y="264" textAnchor="middle" className="fill-[#4b39c6] text-[9.5px] font-mono">
                  最短反例路径 / 证明树
                </text>
              )}
              {i < 2 && <line x1={b.x + 132} y1="239" x2={b.x + 150} y2="239" stroke="#4b39c6" strokeWidth="1.8" markerEnd="url(#arrVerify)" />}
            </g>
          ))}

          {/* 汇流到最终可信交付 */}
          <path d="M 690 75 C 722 75, 722 138, 744 138" fill="none" stroke="#13DEB9" strokeWidth="2" markerEnd="url(#arrVerify)" />
          <path d="M 690 228 C 722 228, 722 170, 744 170" fill="none" stroke="#4b39c6" strokeWidth="2" markerEnd="url(#arrVerify)" />

          <rect x="748" y="102" width="118" height="104" rx="14" fill="#3354f4" />
          <text x="807" y="136" textAnchor="middle" className="fill-white text-[13px] font-bold">可审计交付</text>
          <text x="807" y="158" textAnchor="middle" className="fill-white/90 text-[10.5px]">实证截图 + 日志</text>
          <text x="807" y="176" textAnchor="middle" className="fill-white/90 text-[10.5px]">不变量全覆盖证明</text>
          <text x="807" y="194" textAnchor="middle" className="fill-[#E6FFFA] text-[10px] font-semibold">安心合入主干</text>
        </svg>
      </div>
    </div>
  )
}
