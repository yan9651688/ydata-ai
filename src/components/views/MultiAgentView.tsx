import { MultiAgentTopology } from '../diagrams/MultiAgentTopology'
import { PlainEnglishIntro } from '../layout/PlainEnglishIntro'
import { AlertTriangle, Cpu, ShieldAlert, Terminal } from 'lucide-react'

const COORDINATION_PATTERNS = [
  {
    pattern: '主线程 + 只读侦察子代理',
    skills: 'how / why / recall',
    isolation: '只读上下文隔离',
    output: '20 行带文件行号的紧致摘要',
    antiRule: '严禁把几千行原始日志直接倒进主对话',
  },
  {
    pattern: '双方案先定型',
    skills: 'architect',
    isolation: '结构草图先行',
    output: '类型模型 + 模块边界 + 单一状态归属',
    antiRule: '严禁跨模块改动还没定数据形状就开写',
  },
  {
    pattern: '三路并行盲赛 + 基因嫁接',
    skills: 'arena',
    isolation: '3 模型独立运行 + 异厂盲评',
    output: '胜出底座 + 落选方案亮点嫁接',
    antiRule: 'Fable 与 Opus 属同厂，禁止同厂自审',
  },
  {
    pattern: '大面积扇出 + 排空汇聚',
    skills: 'swarm',
    isolation: 'N 个隔离 Worker 并发',
    output: '单份高信噪比聚合报告',
    antiRule: '严禁多 Worker 写同一分支或共享文件',
  },
  {
    pattern: '三极红队实证对抗',
    skills: 'interrogate',
    isolation: '三模型独立挑刺 + 实跑闸门',
    output: '仅保留经实测证明的真缺陷',
    antiRule: '空泛建议（“建议注意边界”）直接淘汰',
  },
  {
    pattern: '专项代码洁癖审查',
    skills: 'no-comments (Comment Sicko)',
    isolation: '独立评论审查子代理',
    output: '清除废注释 + 声称约束升级为类型',
    antiRule: '复述 What 的注释一律不留',
  },
]

interface MultiAgentViewProps {
  onGoQuickstart?: () => void
}

/**
 * 多代理协同拓扑专题页
 */
export function MultiAgentView({ onGoQuickstart }: MultiAgentViewProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      <PlainEnglishIntro
        headline="一句话看懂：大改先画图，拿不准三家盲赛，活多拆片并行，怕留坑三家挑刺。"
        onGoQuickstart={onGoQuickstart}
      />
      <MultiAgentTopology />

      {/* worker.md 跨代理指令透传协议深解 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 modernize-card p-6">
          <div className="flex items-center gap-2 text-[#3354f4] font-bold text-[14px]">
            <Terminal className="w-4 h-4" />
            为什么子代理总是“忘掉主代理的规范”？— worker.md 注入协议
          </div>
          <p className="text-[13.5px] text-[#475569] mt-2 leading-relaxed">
            在所有现代 Coding Agent 中，通过斜杠命令（如 <code className="text-[#3354f4]">/poteto-mode</code>）激活的规则只存在于<strong>当前主对话上下文</strong>。一旦派生新子代理或后台 Worker，新上下文如同一张白纸——这也是很多多代理团队“主代理很严谨，子代理狂写 Slop”的根因。
          </p>

          <div className="mt-4 rounded-xl bg-[#151633] text-[#E8F7FF] p-4 font-mono text-[12px] leading-relaxed overflow-x-auto">
            <div className="text-[#686d8a] mb-1"># poteto-mode 强制硬规：任何 Task / Project Worker 启程首行</div>
            <div className="text-[#13DEB9]">
              Read /Users/.../pstack/skills/poteto-mode/worker.md before anything else.
            </div>
            <div className="text-[#E2E8F0] mt-2">
              Goal: [一句话说明用户最终目标]
              <br />
              Task: [本次切片的具体交付与实测证据要求]
              <br />
              Bundle root: /Users/.../pstack/skills/poteto-mode/SKILL.md
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <div className="rounded-lg bg-[#E6FFFA]/65 border border-[#13DEB9]/35 p-3.5">
              <div className="text-[12.5px] font-bold text-[#027A74]">默认派发规范</div>
              <p className="text-[12px] text-[#475569] mt-1 leading-relaxed">
                默认使用 <code className="font-mono">poteto-agent</code>、后台异步并发执行，避免主线程空等。
              </p>
            </div>
            <div className="rounded-lg bg-[#e9efff]/75 border border-[#3354f4]/30 p-3.5">
              <div className="text-[12.5px] font-bold text-[#3354f4]">先分离、后串行</div>
              <p className="text-[12px] text-[#475569] mt-1 leading-relaxed">
                并发写代码优先为每个 PR 分配独立 <code className="font-mono">git worktree</code>，从根源消除写冲突。
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 modernize-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#FA896B] font-bold text-[14px]">
              <ShieldAlert className="w-4 h-4" />
              自治边界与“敢说不”原则
            </div>
            <p className="text-[13px] text-[#475569] mt-2 leading-relaxed">
              pstack 明确区分<strong>可逆推进</strong>与<strong>不可逆红线</strong>，并反抗 AI 天生的讨好倾向（Sycophancy）：
            </p>
            <ul className="mt-3 space-y-2.5 text-[13px]">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-[#13DEB9] mt-1.5 shrink-0" />
                <span className="text-[#151633]">
                  <strong>可逆操作大胆推进：</strong>读码、改本地分支、跑测试、发内部评估均不阻塞询问人类。
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-[#FA896B] mt-1.5 shrink-0" />
                <span className="text-[#151633]">
                  <strong>不可逆写操作必须暂停：</strong>强推共享分支、线上发布、删生产数据、对外发客户消息一律先确认。
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-[#3354f4] mt-1.5 shrink-0" />
                <span className="text-[#151633]">
                  <strong>No 是完全合法的回答：</strong>被问及是否加功能或评估方案时，坦诚直说“这不值得做”，拒绝无脑迎合。
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-[#FEF5E5] p-3.5 flex items-start gap-2.5 text-[12.5px] text-[#8A5A00]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#FFAE1F]" />
            <span>
              <strong>多代理成本提醒：</strong>只有真正跨越边界或存在设计分叉时才拉起 arena / interrogate；简单单文件改动直接单代理速战速决。
            </span>
          </div>
        </div>
      </div>

      {/* 6 种多代理协同模式对比表 */}
      <div className="modernize-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="w-5 h-5 text-[#3354f4]" />
          <h3 className="text-[18px] font-bold text-[#151633]">六种多代理协作模式速查表</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e4e7f6] text-[12px] font-semibold text-[#4c506b]">
                <th className="py-3 pr-4">协作模式</th>
                <th className="py-3 px-3">核心技能</th>
                <th className="py-3 px-3">隔离策略</th>
                <th className="py-3 px-3">回传产物</th>
                <th className="py-3 pl-3">硬性红线</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e7f6] text-[13px]">
              {COORDINATION_PATTERNS.map((row) => (
                <tr key={row.pattern} className="hover:bg-[#f5f6fe]">
                  <td className="py-3.5 pr-4 font-bold text-[#151633] whitespace-nowrap">{row.pattern}</td>
                  <td className="py-3.5 px-3 font-mono text-[12px] text-[#3354f4]">{row.skills}</td>
                  <td className="py-3.5 px-3 text-[#475569]">{row.isolation}</td>
                  <td className="py-3.5 px-3 text-[#151633]">{row.output}</td>
                  <td className="py-3.5 pl-3 text-[#D95334] text-[12.5px]">{row.antiRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
