import { useState } from 'react'
import { Check, Copy, Cpu, ShieldCheck } from 'lucide-react'
import type { BudgetTier } from '../../types'
import { generateModelsMdc, MODEL_ROLES, resolveModelForBudget } from '../../data/modelsData'
import { PlainEnglishIntro } from '../layout/PlainEnglishIntro'

const TIER_META: {
  tier: BudgetTier
  title: string
  effort: string
  costHint: string
  desc: string
  color: string
  bg: string
}[] = [
  {
    tier: 'large',
    title: 'Large · 技能原厂默认',
    effort: '主力 xhigh 推理',
    costHint: '高深度 / 高 Token',
    desc: '完全保持 pstack 默认深度（无角色超过 xhigh），适合核心架构攻坚、疑难根因排查与通宵质量兜底。',
    color: '#3354f4',
    bg: '#e9efff',
  },
  {
    tier: 'medium',
    title: 'Medium · 日常均衡档',
    effort: '全员下移 1 档 (high)',
    costHint: '响应快 / 性价比高',
    desc: '所有角色沿 xhigh → high → medium → low 统一下移一档，日常功能开发与重构的黄金甜点位。',
    color: '#02B3A9',
    bg: '#E6FFFA',
  },
  {
    tier: 'small',
    title: 'Small · 轻量低成本档',
    effort: '全员下移 2 档 (medium)',
    costHint: '极低延迟 / 省额度',
    desc: '所有角色下移两档（触底停在 low），适合个人中小型仓库或对速度与额度高度敏感的日常场景。',
    color: '#FFAE1F',
    bg: '#FEF5E5',
  },
]

const FAMILY_PILLS = [
  {
    name: 'Opus 5.5 (-fast)',
    vendor: 'Anthropic · 主力执行与写作',
    color: '#3354f4',
    bg: '#e9efff',
    desc: '默认承担功能、重构、排障、性能、爬坡、写作与 Swarm Workers；始终使用 -fast 版本兼顾吞吐。',
  },
  {
    name: 'Fable 5.2',
    vendor: 'Anthropic · 评审面板 & 升级后备',
    color: '#FFAE1F',
    bg: '#FEF5E5',
    desc: '不带 -fast；平时仅进入三方评审面板（Arena / Interrogate），或当 Opus 同一简报连续失败 2 次后才自动升级接管。',
  },
  {
    name: 'Gemini 4 Neon',
    vendor: 'Google · 异厂独立裁判极',
    color: '#02B3A9',
    bg: '#E6FFFA',
    desc: '无 max/fast 后缀，以最高档 xhigh 坐镇评审面板与跨厂商裁判池，从物理上打破 Anthropic 同厂盲区。',
  },
]

interface ModelsBudgetViewProps {
  onGoQuickstart?: () => void
}

/**
 * 三模型调度与交互式预算配置器（100% 复现 setup-pstack Step 3(b) & Step 5 逻辑）
 */
export function ModelsBudgetView({ onGoQuickstart }: ModelsBudgetViewProps) {
  const [tier, setTier] = useState<BudgetTier>('large')
  const [copied, setCopied] = useState(false)

  const generatedMdc = generateModelsMdc(tier)

  const handleCopy = () => {
    navigator.clipboard?.writeText(generatedMdc)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <PlainEnglishIntro
        headline="一句话看懂：平时主力快准稳，点下方三档预算自动降档并导出配置文件。"
        onGoQuickstart={onGoQuickstart}
      />
      {/* 三大模型家族职责分工 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FAMILY_PILLS.map((f) => (
          <div key={f.name} className="modernize-card p-5 space-y-2.5">
            <span
              className="inline-block text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: f.bg, color: f.color }}
            >
              {f.vendor}
            </span>
            <h3 className="text-[18px] font-extrabold text-[#151633] font-mono">{f.name}</h3>
            <p className="text-[13px] text-[#475569] leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* 预算档位交互选择器 */}
      <div className="modernize-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 text-[#3354f4] text-[12px] font-bold uppercase tracking-wider">
              <Cpu className="w-4 h-4" />
              交互式 /setup-pstack 推理预算演练
            </div>
            <h2 className="text-[20px] font-bold text-[#151633] mt-1">
              切换预算档位，实时观察 9 大角色的模型降档规则
            </h2>
          </div>
          <span className="text-[12px] font-mono text-[#4c506b] bg-[#eceef9] px-3 py-1 rounded-full">
            推理阶梯：xhigh &gt; high &gt; medium &gt; low
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {TIER_META.map((item) => {
            const isSel = tier === item.tier
            return (
              <button
                key={item.tier}
                type="button"
                onClick={() => setTier(item.tier)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  isSel
                    ? 'bg-white shadow-[0_8px_22px_rgba(93,135,255,0.16)]'
                    : 'bg-[#FAFBFD] border-[#e4e7f6] hover:bg-white'
                }`}
                style={{
                  borderColor: isSel ? item.color : undefined,
                  borderWidth: isSel ? '2px' : '1px',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#151633] whitespace-nowrap">
                    {item.title}
                  </span>
                  <span
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    {item.effort}
                  </span>
                </div>
                <p className="text-[12.5px] text-[#4c506b] mt-2 leading-relaxed">{item.desc}</p>
                <div className="text-[11.5px] font-mono font-semibold mt-2.5" style={{ color: item.color }}>
                  {item.costHint}
                </div>
              </button>
            )
          })}
        </div>

        {/* 动态角色路由表 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e4e7f6] text-[12px] font-semibold text-[#4c506b]">
                <th className="py-3 pr-3">角色名</th>
                <th className="py-3 px-3">当前预算（{tier}）实际分配模型</th>
                <th className="py-3 pl-3">选型底层逻辑</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e7f6] text-[13px]">
              {MODEL_ROLES.map((role) => (
                <tr key={role.id} className="hover:bg-[#f5f6fe] align-top">
                  <td className="py-3.5 pr-3 whitespace-nowrap">
                    <div className="font-bold text-[#151633]">{role.zhRole}</div>
                    <div className="text-[11.5px] font-mono text-[#686d8a]">{role.role}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex flex-wrap gap-1.5">
                      {role.defaultModels.map((m) => {
                        const resolved = resolveModelForBudget(m, tier)
                        const changed = resolved !== m
                        return (
                          <span
                            key={m}
                            className={`font-mono text-[11.5px] px-2.5 py-1 rounded-md border ${
                              changed
                                ? 'bg-[#E6FFFA] text-[#027A74] border-[#13DEB9]/40 font-semibold'
                                : 'bg-[#e9efff]/75 text-[#3B5BDB] border-[#3354f4]/20 font-medium'
                            }`}
                          >
                            {resolved}
                          </span>
                        )
                      })}
                    </div>
                  </td>
                  <td className="py-3.5 pl-3 text-[#475569] text-[12.5px] leading-relaxed">
                    {role.whyThisFamily}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 动态生成的 pstack-models.mdc 规则文件预览与一键复制 */}
      <div className="modernize-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-1.5 text-[#02B3A9] text-[12px] font-bold">
              <ShieldCheck className="w-4 h-4" />
              可直接落盘的幂等配置文件预览
            </div>
            <h3 className="text-[17px] font-bold text-[#151633] mt-0.5 font-mono">
              ~/.cursor/rules/pstack-models.mdc
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#3354f4] hover:bg-[#2443d9] text-white text-[13px] font-semibold cursor-pointer shadow-[0_6px_14px_rgba(93,135,255,0.28)]"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制完整规则文件' : '复制当前档位配置'}
          </button>
        </div>

        <pre className="rounded-xl bg-[#151633] text-[#E8F7FF] p-4 font-mono text-[12px] leading-relaxed overflow-x-auto">
          {generatedMdc}
        </pre>
      </div>
    </div>
  )
}
