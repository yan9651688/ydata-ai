import { useState } from 'react'

type TopoKey = 'architect' | 'arena' | 'swarm' | 'interrogate'

interface TopoMeta {
  key: TopoKey
  title: string
  badge: string
  color: string
  bg: string
  when: string
  mechanism: string
  modelNote: string
}

const TOPO_LIST: TopoMeta[] = [
  {
    key: 'architect',
    title: '/architect · 结构草图定型',
    badge: '先画 2 套形状',
    color: '#3354f4',
    bg: '#e9efff',
    when: '改动跨越函数或模块边界，贸然写代码容易锁死糟糕抽象时',
    mechanism: '先追踪受影响子系统 → 画出 2 套差异化的类型/签名/边界草图 → 按“状态单一所有权、调用方知道最少”择优定型 → 编码期间在环监督。',
    modelNote: '主力单模型深度推理（Opus 5.5 xhigh-fast），争议过大时升级转入 /arena。',
  },
  {
    key: 'arena',
    title: '/arena · 三路盲赛 + 基因嫁接',
    badge: '选底座 + 嫁接强项',
    color: '#4b39c6',
    bg: '#ece8ff',
    when: '面对无先例交互或重大架构决策，单次尝试极易陷入局部最优时',
    mechanism: '同时派 3 个跨家族模型独立解决同一难题 → 由异厂裁判盲评打分定出最强底座 → 把落选方案里最惊艳的局部设计嫁接回主方案。',
    modelNote: '选手：Fable 5.2 / Opus 5.5 / Gemini 4 Neon；裁判池强制避开主代理同厂模型。',
  },
  {
    key: 'swarm',
    title: '/swarm · 扇出并发与单一报告',
    badge: 'N 路分片并行',
    color: '#02B3A9',
    bg: '#E6FFFA',
    when: '需要全仓库扫描、多模块并行核验、批量探索或竞速实验时',
    mechanism: '主控按独立切片扇出 N 个隔离 Worker → 各自并发执行并消化大体积原始输出 → 全部排空后汇总成一份紧致报告回传主线程。',
    modelNote: '默认用 Opus 5.5 high-fast（比主力降一档），在大规模扇出下兼顾速度与成本。',
  },
  {
    key: 'interrogate',
    title: '/interrogate · 三极红队对抗审查',
    badge: '无实证质疑直接淘汰',
    color: '#FA896B',
    bg: '#FDEDE8',
    when: '审查高风险 PR、核心架构方案或怀疑自己有思维盲区时',
    mechanism: '派出三族对抗审查者全力挑刺、试图击穿设计或复现缺陷 → 硬性过滤：只有经真实运行代码/测试证伪的发现才允许呈递给人类。',
    modelNote: '评审团：Fable 5.2 + Opus 5.5 + Gemini 4 Neon 三极并发找盲区。',
  },
]

/**
 * 图 3：四大正交多代理协同拓扑动态 SVG 演示图
 */
export function MultiAgentTopology() {
  const [activeKey, setActiveKey] = useState<TopoKey>('arena')
  const meta = TOPO_LIST.find((t) => t.key === activeKey)!

  return (
    <div className="modernize-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#4b39c6] bg-[#ece8ff] px-2.5 py-1 rounded-full">
            核心理解图 03
          </span>
          <h3 className="text-[20px] font-bold text-[#151633] mt-2">
            四大正交多代理协作拓扑图
          </h3>
          <p className="text-[13.5px] text-[#4c506b] mt-0.5">
            pstack 并不滥用“多代理大杂烩”，而是精准提炼了 4 种各司其职、互不重叠的协同拓扑
          </p>
        </div>
      </div>

      {/* 顶部 4 枚模式切换卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {TOPO_LIST.map((item) => {
          const isActive = item.key === activeKey
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveKey(item.key)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                isActive
                  ? 'bg-white shadow-[0_8px_20px_rgba(93,135,255,0.12)]'
                  : 'bg-[#f7f8ff] border-[#e4e7f6] hover:bg-white'
              }`}
              style={{ borderColor: isActive ? item.color : undefined }}
            >
              <div className="text-[13.5px] font-bold text-[#151633]">{item.title.split(' · ')[0]}</div>
              <div className="text-[12px] text-[#4c506b] mt-0.5">{item.title.split(' · ')[1]}</div>
              <span
                className="inline-block mt-2 text-[11px] font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: item.bg, color: item.color }}
              >
                {item.badge}
              </span>
            </button>
          )
        })}
      </div>

      {/* 动态 SVG 拓扑画布 + 右侧解读 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <div className="xl:col-span-7 rounded-xl border border-[#e4e7f6] bg-[#FAFBFD] p-4">
          {activeKey === 'architect' && (
            <svg viewBox="0 0 600 250" className="w-full h-auto">
              <rect x="20" y="92" width="120" height="64" rx="10" fill="#e9efff" stroke="#3354f4" strokeWidth="1.8" />
              <text x="80" y="120" textAnchor="middle" className="fill-[#151633] text-[12px] font-bold">跨边界需求</text>
              <text x="80" y="138" textAnchor="middle" className="fill-[#3354f4] text-[10.5px]">追踪受影响模块</text>

              <path d="M 140 112 C 175 112, 175 56, 210 56" fill="none" stroke="#3354f4" strokeWidth="2" strokeDasharray="4 4" className="animate-dash-flow" />
              <path d="M 140 136 C 175 136, 175 192, 210 192" fill="none" stroke="#49BEFF" strokeWidth="2" strokeDasharray="4 4" className="animate-dash-flow" />

              <rect x="210" y="24" width="150" height="64" rx="10" fill="#FFFFFF" stroke="#3354f4" strokeWidth="1.6" />
              <text x="285" y="51" textAnchor="middle" className="fill-[#151633] text-[12px] font-bold">形态草图 A</text>
              <text x="285" y="70" textAnchor="middle" className="fill-[#4c506b] text-[10.5px]">类型 + 状态归属 + 签名</text>

              <rect x="210" y="160" width="150" height="64" rx="10" fill="#FFFFFF" stroke="#49BEFF" strokeWidth="1.6" />
              <text x="285" y="187" textAnchor="middle" className="fill-[#151633] text-[12px] font-bold">形态草图 B</text>
              <text x="285" y="206" textAnchor="middle" className="fill-[#4c506b] text-[10.5px]">替代边界与调用契约</text>

              <path d="M 360 56 C 398 56, 398 112, 434 112" fill="none" stroke="#3354f4" strokeWidth="2" />
              <path d="M 360 192 C 398 192, 398 136, 434 136" fill="none" stroke="#CBD5E1" strokeWidth="1.6" strokeDasharray="3 3" />

              <rect x="434" y="82" width="146" height="84" rx="12" fill="#E6FFFA" stroke="#13DEB9" strokeWidth="2" />
              <text x="507" y="110" textAnchor="middle" className="fill-[#027A74] text-[12px] font-bold">唯一状态归属定型</text>
              <text x="507" y="130" textAnchor="middle" className="fill-[#151633] text-[10.5px]">调用方知道最少</text>
              <text x="507" y="148" textAnchor="middle" className="fill-[#02B3A9] text-[10px] font-semibold">编码期持续在环校验</text>
            </svg>
          )}

          {activeKey === 'arena' && (
            <svg viewBox="0 0 600 250" className="w-full h-auto">
              <rect x="14" y="96" width="102" height="58" rx="10" fill="#ece8ff" stroke="#4b39c6" strokeWidth="1.8" />
              <text x="65" y="121" textAnchor="middle" className="fill-[#151633] text-[11.5px] font-bold">同一难题</text>
              <text x="65" y="139" textAnchor="middle" className="fill-[#4b39c6] text-[10px]">独立隔离起跑</text>

              {[
                { y: 22, name: 'Fable 5.2', sub: '方案 #1 · 视角 A', c: '#FFAE1F' },
                { y: 96, name: 'Opus 5.5', sub: '方案 #2 · 胜出底座', c: '#3354f4' },
                { y: 170, name: 'Gemini 4 Neon', sub: '方案 #3 · 局部亮点', c: '#13DEB9' },
              ].map((r, i) => (
                <g key={r.name}>
                  <path
                    d={`M 116 125 C 142 125, 142 ${r.y + 29}, 168 ${r.y + 29}`}
                    fill="none"
                    stroke={r.c}
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    className="animate-dash-flow"
                  />
                  <rect x="168" y={r.y} width="132" height="58" rx="10" fill="#FFFFFF" stroke={r.c} strokeWidth="1.8" />
                  <text x="234" y={r.y + 24} textAnchor="middle" className="fill-[#151633] text-[11.5px] font-bold">
                    {r.name}
                  </text>
                  <text x="234" y={r.y + 42} textAnchor="middle" fill={r.c} className="text-[10px] font-medium">
                    {r.sub}
                  </text>
                  <path
                    d={`M 300 ${r.y + 29} C 325 ${r.y + 29}, 325 125, 348 125`}
                    fill="none"
                    stroke={i === 1 ? '#3354f4' : '#94A3B8'}
                    strokeWidth={i === 1 ? '2.2' : '1.5'}
                  />
                </g>
              ))}

              <rect x="348" y="84" width="104" height="82" rx="10" fill="#FEF5E5" stroke="#FFAE1F" strokeWidth="1.8" />
              <text x="400" y="110" textAnchor="middle" className="fill-[#9A6700] text-[11.5px] font-bold">异厂盲评</text>
              <text x="400" y="128" textAnchor="middle" className="fill-[#151633] text-[10px]">隐藏模型名</text>
              <text x="400" y="145" textAnchor="middle" className="fill-[#9A6700] text-[9.5px]">杜绝同源偏见</text>

              <line x1="452" y1="125" x2="478" y2="125" stroke="#4b39c6" strokeWidth="2.2" />

              <rect x="478" y="76" width="110" height="98" rx="12" fill="#4b39c6" />
              <text x="533" y="106" textAnchor="middle" className="fill-white text-[12px] font-bold">基因嫁接</text>
              <text x="533" y="126" textAnchor="middle" className="fill-white/90 text-[10px]">#2 最强底座</text>
              <text x="533" y="143" textAnchor="middle" className="fill-white/90 text-[10px]">+ #3 精华片段</text>
              <text x="533" y="160" textAnchor="middle" className="fill-[#E6FFFA] text-[9.5px] font-semibold">融合终极方案</text>
            </svg>
          )}

          {activeKey === 'swarm' && (
            <svg viewBox="0 0 600 250" className="w-full h-auto">
              <rect x="16" y="92" width="118" height="66" rx="10" fill="#E6FFFA" stroke="#02B3A9" strokeWidth="1.8" />
              <text x="75" y="120" textAnchor="middle" className="fill-[#151633] text-[12px] font-bold">主线程分片</text>
              <text x="75" y="139" textAnchor="middle" className="fill-[#02847C] text-[10px]">保护主上下文窗口</text>

              {['Worker 1 · 模块 A', 'Worker 2 · 模块 B', 'Worker 3 · 模块 C', 'Worker N · 竞速验证'].map((w, idx) => {
                const y = 16 + idx * 58
                return (
                  <g key={w}>
                    <path
                      d={`M 134 125 C 168 125, 168 ${y + 22}, 202 ${y + 22}`}
                      fill="none"
                      stroke="#13DEB9"
                      strokeWidth="1.8"
                      strokeDasharray="4 4"
                      className="animate-dash-flow"
                    />
                    <rect x="202" y={y} width="186" height="44" rx="8" fill="#FFFFFF" stroke="#13DEB9" strokeWidth="1.5" />
                    <text x="295" y={y + 20} textAnchor="middle" className="fill-[#151633] text-[11px] font-bold">{w}</text>
                    <text x="295" y={y + 35} textAnchor="middle" className="fill-[#4c506b] text-[9.5px] font-mono">
                      首行读 worker.md · 独立隔离
                    </text>
                    <path
                      d={`M 388 ${y + 22} C 418 ${y + 22}, 418 125, 446 125`}
                      fill="none"
                      stroke="#3354f4"
                      strokeWidth="1.6"
                    />
                  </g>
                )
              })}

              <rect x="446" y="80" width="138" height="90" rx="12" fill="#e9efff" stroke="#3354f4" strokeWidth="2" />
              <text x="515" y="110" textAnchor="middle" className="fill-[#3354f4] text-[12px] font-bold">排空并汇聚</text>
              <text x="515" y="130" textAnchor="middle" className="fill-[#151633] text-[10.5px]">仅输出 1 份紧凑报告</text>
              <text x="515" y="148" textAnchor="middle" className="fill-[#4c506b] text-[9.5px]">丢弃海量原始噪音</text>
            </svg>
          )}

          {activeKey === 'interrogate' && (
            <svg viewBox="0 0 600 250" className="w-full h-auto">
              <rect x="16" y="88" width="112" height="74" rx="10" fill="#e9efff" stroke="#3354f4" strokeWidth="1.8" />
              <text x="72" y="119" textAnchor="middle" className="fill-[#151633] text-[12px] font-bold">待审 PR / 设计</text>
              <text x="72" y="138" textAnchor="middle" className="fill-[#3354f4] text-[10px]">进入对抗压力场</text>

              {[
                { y: 24, label: '红队 A · Fable 5.2', attack: '攻边界与逻辑漏洞' },
                { y: 98, label: '红队 B · Opus 5.5', attack: '攻架构与类型破绽' },
                { y: 172, label: '红队 C · Gemini 4 Neon', attack: '攻并发与隐性假设' },
              ].map((r) => (
                <g key={r.label}>
                  <path
                    d={`M 128 125 C 152 125, 152 ${r.y + 27}, 174 ${r.y + 27}`}
                    fill="none"
                    stroke="#FA896B"
                    strokeWidth="1.8"
                    strokeDasharray="4 4"
                    className="animate-dash-flow"
                  />
                  <rect x="174" y={r.y} width="152" height="54" rx="9" fill="#FFFDFC" stroke="#FA896B" strokeWidth="1.6" />
                  <text x="250" y={r.y + 23} textAnchor="middle" className="fill-[#151633] text-[11px] font-bold">{r.label}</text>
                  <text x="250" y={r.y + 40} textAnchor="middle" className="fill-[#D95334] text-[10px]">{r.attack}</text>
                  <path
                    d={`M 326 ${r.y + 27} C 350 ${r.y + 27}, 350 125, 372 125`}
                    fill="none"
                    stroke="#FA896B"
                    strokeWidth="1.5"
                  />
                </g>
              ))}

              {/* 实证过滤闸门 */}
              <polygon points="418,74 466,125 418,176 370,125" fill="#FEF5E5" stroke="#FFAE1F" strokeWidth="2" />
              <text x="418" y="121" textAnchor="middle" className="fill-[#9A6700] text-[10.5px] font-bold">实跑验证</text>
              <text x="418" y="136" textAnchor="middle" className="fill-[#9A6700] text-[9.5px]">过滤空话</text>

              <line x1="466" y1="125" x2="492" y2="125" stroke="#13DEB9" strokeWidth="2.2" />

              <rect x="492" y="84" width="96" height="82" rx="10" fill="#E6FFFA" stroke="#13DEB9" strokeWidth="2" />
              <text x="540" y="114" textAnchor="middle" className="fill-[#027A74] text-[11.5px] font-bold">幸存真缺陷</text>
              <text x="540" y="134" textAnchor="middle" className="fill-[#151633] text-[10px]">附复现证据</text>
              <text x="540" y="150" textAnchor="middle" className="fill-[#02B3A9] text-[9.5px]">零废话评审</text>
            </svg>
          )}
        </div>

        {/* 右侧详尽解说 */}
        <div className="xl:col-span-5 space-y-3.5">
          <div className="rounded-xl p-4 border" style={{ backgroundColor: meta.bg, borderColor: `${meta.color}33` }}>
            <div className="text-[16px] font-bold text-[#151633]">{meta.title}</div>
            <p className="text-[13px] text-[#475569] mt-1.5 leading-relaxed">
              <strong className="text-[#151633]">适用时机：</strong>
              {meta.when}
            </p>
          </div>
          <div className="rounded-xl border border-[#e4e7f6] bg-white p-4 space-y-3">
            <div>
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#3354f4]">执行机制</div>
              <p className="text-[13.5px] text-[#151633] mt-1 leading-relaxed">{meta.mechanism}</p>
            </div>
            <div className="pt-2.5 border-t border-[#e4e7f6]">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#02B3A9]">模型调度策略</div>
              <p className="text-[13px] text-[#4c506b] mt-1 leading-relaxed">{meta.modelNote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
