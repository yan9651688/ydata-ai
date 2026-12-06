/**
 * 图 2：上下文经济学对比图 + worker.md 子代理指令注入协议可视化
 * 直观揭示 pstack 为何能塞下 60 个技能却不拖垮模型注意力
 */
export function ContextEconomicsDiagram() {
  return (
    <div className="modernize-card p-6">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#02B3A9] bg-[#E6FFFA] px-2.5 py-1 rounded-full">
          核心理解图 02
        </span>
        <h3 className="text-[20px] font-bold text-[#2A3547] mt-2">
          上下文经济学：为什么 59 / 60 个技能默认“静默”？
        </h3>
        <p className="text-[13.5px] text-[#5A6A85] mt-0.5">
          对比“传统全量规则堆砌”与“pstack 漏斗式渐进披露 + worker.md 跨代理透传协议”的本质差异
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 左图：传统散装提示词污染模型 */}
        <div className="rounded-xl border border-[#FA896B]/30 bg-[#FFFDFC] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-bold text-[#2A3547]">传统做法：全量 Rules / Skills 堆砌</span>
            <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FDEDE8] text-[#FA896B]">
              注意力严重稀释
            </span>
          </div>

          <svg viewBox="0 0 460 215" className="w-full h-auto">
            {/* 拥挤的系统上下文大框 */}
            <rect x="8" y="10" width="444" height="118" rx="10" fill="#FDEDE8" fillOpacity="0.45" stroke="#FA896B" strokeDasharray="5 4" />
            <text x="20" y="30" className="fill-[#D95334] text-[11.5px] font-bold">
              每次对话开场即强行注入 ~30,000 词规则（无论用不用得到）
            </text>

            {/* 塞满的小块 */}
            {[
              'TS 规范', 'PR 模板', '重构指南', '基准测试', 'TLA+ 规约', '写作风格',
              '24条原则全集', '调试套路', 'CI看护', '安全审计', 'Worktree清理', 'UI检查',
            ].map((tag, i) => {
              const col = i % 4
              const row = Math.floor(i / 4)
              return (
                <g key={tag}>
                  <rect
                    x={20 + col * 106}
                    y={42 + row * 26}
                    width="98"
                    height="20"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#FA896B"
                    strokeOpacity="0.45"
                  />
                  <text x={69 + col * 106} y={55 + row * 26} textAnchor="middle" className="fill-[#7A3524] text-[10px]">
                    {tag}
                  </text>
                </g>
              )
            })}

            {/* 下方狭窄的真实任务空间 */}
            <rect x="8" y="142" width="444" height="62" rx="10" fill="#FFFFFF" stroke="#E2E8F0" />
            <rect x="20" y="154" width="320" height="16" rx="4" fill="#FA896B" fillOpacity="0.25" />
            <text x="26" y="166" className="fill-[#B83E22] text-[10.5px] font-semibold">
              75% 有效注意力被无关规则挤占 → 遗忘用户核心目标、机械复读口号
            </text>
            <rect x="348" y="154" width="92" height="16" rx="4" fill="#CBD5E1" />
            <text x="394" y="166" textAnchor="middle" className="fill-[#334155] text-[10px] font-semibold">
              真实任务 25%
            </text>
            <text x="20" y="191" className="fill-[#64748B] text-[10.5px]">
              致命缺陷：子代理启动后又完全丢失上述斜杠上下文，主/子标准彻底割裂。
            </text>
          </svg>
        </div>

        {/* 右图：pstack 漏斗渐进披露 + worker.md 透传 */}
        <div className="rounded-xl border border-[#5D87FF]/30 bg-[#FAFCFF] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[14px] font-bold text-[#2A3547]">pstack 方案：漏斗按需披露 + 协议注入</span>
            <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E6FFFA] text-[#02B3A9]">
              高信噪比 · 零污染
            </span>
          </div>

          <svg viewBox="0 0 460 215" className="w-full h-auto">
            {/* 顶层：静态静默仓 */}
            <rect x="8" y="10" width="444" height="44" rx="8" fill="#ECF2FF" stroke="#5D87FF" strokeOpacity="0.4" />
            <text x="22" y="29" className="fill-[#2A3547] text-[11.5px] font-bold">
              平时静态零负载：58 个技能设 disable-model-invocation: true
            </text>
            <text x="22" y="45" className="fill-[#5A6A85] text-[10px]">
              普通问答零触发，仅 /setup-pstack 支持自然语言唤醒
            </text>

            {/* 漏斗箭头 */}
            <path d="M 160 54 L 185 78 L 275 78 L 300 54 Z" fill="#5D87FF" fillOpacity="0.14" />
            <text x="230" y="71" textAnchor="middle" className="fill-[#5D87FF] text-[10.5px] font-bold">
              /poteto-mode 按需路由
            </text>

            {/* 中层：精确加载 */}
            <rect x="34" y="80" width="182" height="54" rx="8" fill="#FFFFFF" stroke="#5D87FF" strokeWidth="1.5" />
            <text x="46" y="99" className="fill-[#5D87FF] text-[11px] font-bold">主线程精准装载</text>
            <text x="46" y="115" className="fill-[#475569] text-[10px]">1 套 Playbook + 2~3 条命中的</text>
            <text x="46" y="128" className="fill-[#475569] text-[10px]">叶节点原则（读过才许引用）</text>

            {/* 向右虚线箭头：worker.md 协议 */}
            <line x1="216" y1="107" x2="254" y2="107" stroke="#02B3A9" strokeWidth="2" strokeDasharray="4 3" className="animate-dash-flow" />

            {/* 右侧子代理隔离区 */}
            <rect x="256" y="80" width="196" height="54" rx="8" fill="#E6FFFA" stroke="#13DEB9" strokeWidth="1.5" />
            <text x="268" y="99" className="fill-[#02847C] text-[11px] font-bold">子代理 worker.md 注入协议</text>
            <text x="268" y="115" className="fill-[#0F514D] text-[9.5px] font-mono">
              首行: Read .../worker.md
            </text>
            <text x="268" y="128" className="fill-[#0F514D] text-[10px]">
              繁重搜索隔离执行，只回传摘要
            </text>

            {/* 底层结果 */}
            <rect x="8" y="148" width="444" height="56" rx="10" fill="#FFFFFF" stroke="#13DEB9" strokeOpacity="0.45" />
            <rect x="20" y="160" width="356" height="16" rx="4" fill="#13DEB9" fillOpacity="0.22" />
            <text x="28" y="172" className="fill-[#027A74] text-[10.5px] font-semibold">
              85%+ 注意力聚焦真实任务与精准约束，主/子代理纪律完全同频
            </text>
            <rect x="382" y="160" width="58" height="16" rx="4" fill="#ECF2FF" />
            <text x="411" y="172" textAnchor="middle" className="fill-[#5D87FF] text-[10px] font-semibold">
              开销 15%
            </text>
            <text x="20" y="194" className="fill-[#5A6A85] text-[10.5px]">
              这就是 pstack 能容纳 60 个技能、30,174 词却不失控的底层结构密码。
            </text>
          </svg>
        </div>
      </div>
    </div>
  )
}
