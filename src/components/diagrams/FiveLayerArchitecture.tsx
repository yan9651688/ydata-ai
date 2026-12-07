import { useState } from 'react'
import { CheckCircle2, Info } from 'lucide-react'

interface ArchLayer {
  id: string
  step: string
  title: string
  subtitle: string
  color: string
  bg: string
  nodes: string[]
  sourceFact: string
  whyItMatters: string
  commonPitfall: string
}

const ARCH_LAYERS: ArchLayer[] = [
  {
    id: 'dispatch',
    step: 'L1 分派层',
    title: '单入口意图标定（/poteto-mode）',
    subtitle: '用户简短提示词 + 明确验收条件 → 目标复述与最小改动边界',
    color: '#3354f4',
    bg: '#e9efff',
    nodes: ['用户目标 + 验收标准', '/poteto-mode 唯一中枢', 'setup-pstack 预算规则'],
    sourceFact:
      '60 个技能中有 59 个标记了 disable-model-invocation: true，只有 /setup-pstack 允许自然语言自动唤醒，防止普通对话被规则污染。',
    whyItMatters:
      '避免用户手写一长串“先用 A 再用 B 最后用 C”的脆弱指令；人类只需定义“做什么”和“怎么算做完”，路由权交给中枢。',
    commonPitfall: '很多人把几十条技能全部开启自动匹配，结果模型每次问个小问题都把上万 token 的规则读进上下文。',
  },
  {
    id: 'playbook',
    step: 'L2 编排层',
    title: '22 套路由 Playbook 状态机',
    subtitle: '匹配精确流程并将步骤原样写入 Todo 清单，杜绝跳步与遗漏',
    color: '#49BEFF',
    bg: '#E8F7FF',
    nodes: ['诊断类 (5)', '研发类 (5)', '交付看护 (3)', '自治长程 (4)', '技能/会话 (5)'],
    sourceFact:
      'Playbook 覆盖从 127 词的 authoring-a-skill 到 1,203 词的 autopilot-full；首条步骤即把整套流程逐项挂入待办清单。',
    whyItMatters:
      '把隐性工程 SOP 显性化：修 Bug 必须先复现，做性能必须先过 benchmark-checklist，开 PR 必须走 opening-a-pr。',
    commonPitfall: '不按 Playbook 编排时，模型往往在刚写完代码就急着宣布“已完成”，跳过了复现对照与波及范围检查。',
  },
  {
    id: 'parallel',
    step: 'L3 协同层',
    title: '四大正交多代理拓扑 + worker.md 注入',
    subtitle: '跨模型家族并行探索、对抗评审与上下文隔离',
    color: '#02B3A9',
    bg: '#E6FFFA',
    nodes: ['architect 境界定型', 'arena 三路盲赛嫁接', 'swarm 扇出汇聚', 'interrogate 红队对抗'],
    sourceFact:
      '任何派生的 Task 子代理或后台 Worker，首行必须包含 "Read <path>/worker.md before anything else."，并按三族模型（Opus / Fable / Gemini）分派角色。',
    whyItMatters:
      '主线程只收结构化摘要（Guard the Context Window），高风险决策由异厂模型盲评击破盲区。',
    commonPitfall: '直接派普通子代理而不传 worker.md，会导致子代理失去所有反 Slop 与实测铁律，产出粗糙代码。',
  },
  {
    id: 'principles',
    step: 'L4 约束层',
    title: '24 条叶节点原则 + 反 Slop 清洗门禁',
    subtitle: '读过原文才许引用 + 代码注释净化 + 五级防御阶梯',
    color: '#FFAE1F',
    bg: '#FEF5E5',
    nodes: ['核心思考 (10)', '架构类型 (6)', '验证求真 (5)', '委派/元改进 (3)', 'unslop 净化'],
    sourceFact:
      'poteto-mode 明确要求：回复必须点名具体原则改变了哪项选择，且严禁引用本会话未读取完整 SKILL.md 的原则；交付前必经 unslop 与 no-comments。',
    whyItMatters:
      '把“原则”从空洞口号变成可审计的因果链，并通过 /correct 把重复失误固化进类型、Lint 与脚本结构中。',
    commonPitfall: '在系统提示词里列出 20 条原则口号，模型只会在总结时顺口复读“我遵循了第一性原理”，实际代码毫无体现。',
  },
  {
    id: 'verify-ship',
    step: 'L5 证明与交付层',
    title: '双轨验证 + 22,236 行代码门禁 + 有序合入',
    subtitle: '实机运行取证 + TLA+/Lean 4 形式化证明 → 绿灯 PR 栈自底向上合入',
    color: '#4b39c6',
    bg: '#ece8ff',
    nodes: ['verify-<app> 实机取证', 'statechart TLA+/Lean 4', 'watch-pr (3,810行)', 'babysit & shipping'],
    sourceFact:
      '内置 18,185 行 statechart 形式化验证管线 + 3,810 行 watch-pr 看护引擎 + TSV 审计日志，将脆弱流程完全代码化。',
    whyItMatters:
      '“能编译”不算完工，真跑通或数学证明过才算完工；让通宵自治产出的 PR 具备可回溯的信任链。',
    commonPitfall: '只看 tsc / 单测绿灯就合入，忽略真实运行态回归与高危并发竞态。',
  },
]

/**
 * 图 1：pstack 五层认知调度引擎交互式 SVG 架构图
 * 点击任意层，右侧即刻呈现源码事实、设计动机与常见误区
 */
export function FiveLayerArchitecture() {
  const [selectedId, setSelectedId] = useState<string>('dispatch')
  const active = ARCH_LAYERS.find((l) => l.id === selectedId) ?? ARCH_LAYERS[0]

  return (
    <div className="modernize-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#3354f4] bg-[#e9efff] px-2.5 py-1 rounded-full">
            交互架构图 01
          </span>
          <h3 className="text-[20px] font-bold text-[#151633] mt-2">
            pstack 五层认知调度引擎全景图
          </h3>
          <p className="text-[13.5px] text-[#4c506b] mt-0.5">
            点击左侧任意架构层级，检视其在上游源码中的真实实现机制与工程权衡
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 左侧可点击 5 层交互 SVG 流程图 */}
        <div className="xl:col-span-7 bg-[#FAFBFD] rounded-xl border border-[#e4e7f6] p-4">
          <svg viewBox="0 0 676 545" className="w-full h-auto select-none">
            <defs>
              <marker
                id="arrowBlue"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94A3B8" />
              </marker>
            </defs>

            {/* 左侧垂直回流反馈闭环线（L5 -> L1 correct & reflect 自我进化飞轮） */}
            <path
              d="M 52 492 L 18 492 L 18 58 L 52 58"
              fill="none"
              stroke="#4b39c6"
              strokeWidth="1.8"
              strokeDasharray="5 5"
              className="animate-dash-flow"
              markerEnd="url(#arrowBlue)"
            />
            <rect x="6" y="168" width="24" height="218" rx="6" fill="#ece8ff" stroke="#4b39c6" strokeOpacity="0.28" />
            <text
              x="18"
              y="277"
              transform="rotate(-90 18 277)"
              textAnchor="middle"
              className="fill-[#4b39c6] text-[10.5px] font-semibold tracking-wider"
            >
              /correct &amp; /reflect 经验回写闭环
            </text>

            {ARCH_LAYERS.map((layer, index) => {
              const y = 14 + index * 106
              const isSelected = layer.id === selectedId

              return (
                <g
                  key={layer.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(layer.id)}
                >
                  {/* 层级连接箭头 */}
                  {index < ARCH_LAYERS.length - 1 && (
                    <line
                      x1="360"
                      y1={y + 84}
                      x2="360"
                      y2={y + 102}
                      stroke="#94A3B8"
                      strokeWidth="1.8"
                      markerEnd="url(#arrowBlue)"
                    />
                  )}

                  {/* 主卡片底框 */}
                  <rect
                    x="58"
                    y={y}
                    width="604"
                    height="84"
                    rx="12"
                    fill="#FFFFFF"
                    stroke={isSelected ? layer.color : '#E2E8F0'}
                    strokeWidth={isSelected ? '2.2' : '1.2'}
                  />
                  {/* 选中状态柔和外发光描边 */}
                  {isSelected && (
                    <rect
                      x="55"
                      y={y - 3}
                      width="610"
                      height="90"
                      rx="14"
                      fill="none"
                      stroke={layer.color}
                      strokeOpacity="0.18"
                      strokeWidth="5"
                    />
                  )}

                  {/* 左侧层级彩色竖条 */}
                  <rect x="58" y={y} width="7" height="84" rx="3.5" fill={layer.color} />

                  {/* 层级徽章 */}
                  <rect x="76" y={y + 12} width="82" height="22" rx="6" fill={layer.bg} />
                  <text
                    x="117"
                    y={y + 27}
                    textAnchor="middle"
                    fill={layer.color}
                    className="text-[11px] font-bold"
                  >
                    {layer.step}
                  </text>

                  {/* 标题 */}
                  <text x="168" y={y + 27} className="fill-[#151633] text-[13.5px] font-bold">
                    {layer.title}
                  </text>

                  {/* 节点药丸组 */}
                  {layer.nodes.map((node, nIdx) => {
                    const availW = 572
                    const gap = 8
                    const pillW = (availW - (layer.nodes.length - 1) * gap) / layer.nodes.length
                    const px = 76 + nIdx * (pillW + gap)
                    return (
                      <g key={node}>
                        <rect
                          x={px}
                          y={y + 46}
                          width={pillW}
                          height="26"
                          rx="6"
                          fill={isSelected ? layer.bg : '#f5f6fe'}
                          stroke={isSelected ? layer.color : '#e4e7f6'}
                          strokeOpacity={isSelected ? 0.35 : 1}
                          strokeWidth="1"
                        />
                        <text
                          x={px + pillW / 2}
                          y={y + 63}
                          textAnchor="middle"
                          className="fill-[#151633] text-[10.5px] font-medium"
                        >
                          {node}
                        </text>
                      </g>
                    )
                  })}
                </g>
              )
            })}
          </svg>
        </div>

        {/* 右侧深度解析面板 */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          <div
            className="rounded-xl p-5 border transition-all"
            style={{ backgroundColor: active.bg, borderColor: `${active.color}33` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white"
                style={{ color: active.color }}
              >
                {active.step}
              </span>
              <span className="text-[12px] text-[#4c506b] font-mono">点击左侧切换层级</span>
            </div>
            <h4 className="text-[18px] font-bold text-[#151633] mt-3">{active.title}</h4>
            <p className="text-[13px] text-[#475569] mt-1 leading-relaxed">{active.subtitle}</p>
          </div>

          <div className="rounded-xl border border-[#e4e7f6] bg-white p-5 space-y-4">
            <div>
              <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#3354f4] uppercase tracking-wide">
                <CheckCircle2 className="w-4 h-4" />
                上游源码事实
              </div>
              <p className="text-[13.5px] text-[#151633] mt-1.5 leading-relaxed">
                {active.sourceFact}
              </p>
            </div>

            <div className="pt-3 border-t border-[#e4e7f6]">
              <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#02B3A9] uppercase tracking-wide">
                <Info className="w-4 h-4" />
                为什么这样设计
              </div>
              <p className="text-[13.5px] text-[#475569] mt-1.5 leading-relaxed">
                {active.whyItMatters}
              </p>
            </div>

            <div className="pt-3 border-t border-[#e4e7f6]">
              <div className="text-[12.5px] font-bold text-[#FA896B] uppercase tracking-wide">
                常见反模式 / 误区
              </div>
              <p className="text-[13px] text-[#4c506b] mt-1.5 leading-relaxed bg-[#FDEDE8]/55 rounded-lg p-3">
                {active.commonPitfall}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
