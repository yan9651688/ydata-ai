import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  GitBranch,
  Layers,
  LifeBuoy,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react'
import type { SectionId } from '../../types'
import {
  HARNESS_SPECS,
  PLAIN_PROMPT_PARTS,
  PLAIN_RESCUE_LIST,
  QUICKSTART_STEPS,
  REAL_AFTER_TERMINAL,
  REAL_BEFORE_TERMINAL,
  REAL_GIT_DIFF,
  type HarnessId,
} from '../../data/quickstartData'

interface QuickstartViewProps {
  completedSteps: number[]
  initialHarness?: HarnessId
  onToggleStepComplete: (step: number, forceComplete?: boolean) => void
  onResetProgress: () => void
  onNavigate: (section: SectionId) => void
}

/**
 * 极简图文实操课（Google Antigravity × Codex CLI 等权重）
 * 每步只留：1 句目标 + 1 张图 + 1 段命令/对比，零冗余解释
 */
export function QuickstartView({
  completedSteps,
  initialHarness = 'antigravity',
  onToggleStepComplete,
  onResetProgress,
  onNavigate,
}: QuickstartViewProps) {
  const [harness, setHarness] = useState<HarnessId>(initialHarness)
  const [currentStep, setCurrentStep] = useState<number>(() => {
    const firstIncomplete = QUICKSTART_STEPS.find((s) => !completedSteps.includes(s.id))
    return firstIncomplete ? firstIncomplete.id : 1
  })
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [enabledParts, setEnabledParts] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PLAIN_PROMPT_PARTS.map((p) => [p.id, true])),
  )
  const [rescueId, setRescueId] = useState<string>('bro')

  useEffect(() => {
    setHarness(initialHarness)
  }, [initialHarness])

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1600)
  }

  const activeHarness = HARNESS_SPECS[harness]
  const activeParts = PLAIN_PROMPT_PARTS.filter((p) => enabledParts[p.id])
  const missingParts = PLAIN_PROMPT_PARTS.filter((p) => !enabledParts[p.id])
  const assembledPrompt =
    activeParts.length > 0
      ? harness === 'antigravity'
        ? `/poteto-mode ${activeParts.map((p) => p.fragment).join(' ')}`
        : `codex exec "按 ~/.codex/skills/poteto-mode/SKILL.md 执行：${activeParts.map((p) => p.fragment).join(' ')}"`
      : harness === 'antigravity'
        ? '/poteto-mode 修一下待办统计不对的 Bug。'
        : 'codex exec "修一下待办统计不对的 Bug"'

  const activeRescue = PLAIN_RESCUE_LIST.find((r) => r.id === rescueId) ?? PLAIN_RESCUE_LIST[0]
  const isCurrentDone = completedSteps.includes(currentStep)

  const handleCompleteAndNext = () => {
    onToggleStepComplete(currentStep, true)
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* 顶部双 Harness 切换 + 5 步导航 */}
      <div className="modernize-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {(['antigravity', 'codex'] as HarnessId[]).map((id) => {
              const spec = HARNESS_SPECS[id]
              const isSel = harness === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHarness(id)}
                  className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSel ? 'bg-white shadow-sm' : 'bg-[#FAFBFD] border-[#EAEFF4] hover:bg-white'
                  }`}
                  style={{
                    borderColor: isSel ? spec.color : undefined,
                    borderWidth: isSel ? '2px' : '1px',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[14.5px] font-bold text-[#2A3547]">{spec.name}</span>
                      <span
                        className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: spec.bg, color: spec.color }}
                      >
                        {spec.badge}
                      </span>
                    </div>
                    <div className="text-[12px] text-[#5A6A85] mt-0.5 truncate">{spec.tagline}</div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                      isSel ? 'text-white' : 'border-[#CBD5E1] bg-white'
                    }`}
                    style={isSel ? { backgroundColor: spec.color, borderColor: spec.color } : undefined}
                  >
                    {isSel && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[15px] font-extrabold text-[#5D87FF] font-mono tabular-nums px-2">
              {completedSteps.length}/5
            </span>
            {completedSteps.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onResetProgress()
                  setCurrentStep(1)
                }}
                title="重置进度"
                className="p-2 rounded-lg border border-[#DFE5EF] bg-white text-[#5A6A85] hover:text-[#2A3547] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {QUICKSTART_STEPS.map((st) => {
            const done = completedSteps.includes(st.id)
            const active = currentStep === st.id
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setCurrentStep(st.id)}
                className={`px-2.5 py-2 rounded-xl border text-center sm:text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#5D87FF] text-white border-[#5D87FF]'
                    : done
                      ? 'bg-[#E6FFFA] text-[#027A74] border-[#13DEB9]/45'
                      : 'bg-white text-[#5A6A85] border-[#EAEFF4] hover:border-[#5D87FF]/40'
                }`}
              >
                <div className="flex items-center justify-center sm:justify-between gap-1 text-[11px] font-mono font-bold">
                  <span>0{st.id}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 hidden sm:inline" />}
                </div>
                <div className="text-[12px] font-bold mt-0.5 truncate">{st.shortTitle}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Step 1: 装进工具 */}
      {currentStep === 1 && (
        <div className="modernize-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 rounded-xl border border-[#EAEFF4] bg-white p-2">
            <img
              src="./images/doodle-toolbox.jpg"
              alt="平时盖着工具箱，按需拿取"
              className="w-full h-auto rounded-lg block"
            />
          </div>

          <div className="lg:col-span-7 space-y-3.5">
            <h3 className="text-[19px] font-bold text-[#2A3547]">
              1. 安装到 {activeHarness.name}
            </h3>

            <div className="rounded-xl bg-[#2A3547] p-4 text-[#E8F7FF]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11.5px] font-mono text-[#49BEFF]">安装命令</span>
                <button
                  type="button"
                  onClick={() => copyText('s1', activeHarness.installCmd)}
                  className="inline-flex items-center gap-1 text-[11.5px] text-white/85 hover:text-white cursor-pointer"
                >
                  {copiedKey === 's1' ? <Check className="w-3.5 h-3.5 text-[#13DEB9]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 's1' ? '已复制' : '复制'}
                </button>
              </div>
              <pre className="font-mono text-[12px] leading-relaxed overflow-x-auto whitespace-pre-wrap">
                {activeHarness.installCmd}
              </pre>
            </div>

            <pre className="rounded-xl bg-[#FAFBFD] border border-[#EAEFF4] p-3 font-mono text-[12px] text-[#027A74] whitespace-pre-wrap">
              {activeHarness.verifyInstallCmd}
            </pre>
          </div>
        </div>
      )}

      {/* Step 2: 看真报错 */}
      {currentStep === 2 && (
        <div className="modernize-card p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 rounded-xl border-2 border-[#FA896B]/45 p-2 bg-white">
            <img
              src="./images/lab-before-bug.png"
              alt="真实报错截图：完成率 150%"
              className="w-full h-auto rounded-lg block"
            />
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <h3 className="text-[19px] font-bold text-[#2A3547]">
              2. 先复现真故障：删任务后完成率飙到 150%
            </h3>
            <p className="text-[13px] text-[#5A6A85]">
              旧代码用多余变量 `doneCount` 计数，删除时漏减 1。先跑红灯取证：
            </p>
            <div className="rounded-xl bg-[#2A3547] p-4 font-mono text-[12px] text-[#FED7CC] leading-relaxed whitespace-pre-wrap">
              <div className="flex items-center gap-1.5 text-[#FA896B] mb-2">
                <Terminal className="w-3.5 h-3.5" /> 真实终端报错
              </div>
              {REAL_BEFORE_TERMINAL}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: 发人话指令 + 裸 AI vs pstack 左右对比 */}
      {currentStep === 3 && (
        <div className="space-y-5">
          <div className="modernize-card p-6 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 rounded-xl border border-[#EAEFF4] bg-white p-2">
                <img
                  src="./images/doodle-dispatcher.jpg"
                  alt="只对总管说话，自动选路线"
                  className="w-full h-auto rounded-lg block"
                />
              </div>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-[19px] font-bold text-[#2A3547]">
                  3. 勾一勾 5 要素，拼出好指令
                </h3>
                <div className="flex flex-wrap gap-2">
                  {PLAIN_PROMPT_PARTS.map((item) => {
                    const on = enabledParts[item.id]
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setEnabledParts((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                        }
                        className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                          on
                            ? 'bg-[#5D87FF] text-white border-[#5D87FF]'
                            : 'bg-white text-[#5A6A85] border-[#DFE5EF]'
                        }`}
                      >
                        {on && <Check className="w-3.5 h-3.5" />}
                        {item.label}
                      </button>
                    )
                  })}
                </div>

                <div className="rounded-xl bg-[#2A3547] p-4 text-[#E6FFFA]">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11.5px] font-mono text-[#49BEFF]">
                      {activeHarness.name} 指令（{activeParts.length}/5）
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('s3', assembledPrompt)}
                      className="inline-flex items-center gap-1 text-[11.5px] text-white/85 hover:text-white cursor-pointer"
                    >
                      {copiedKey === 's3' ? <Check className="w-3.5 h-3.5 text-[#13DEB9]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 's3' ? '已复制' : '复制'}
                    </button>
                  </div>
                  <div className="font-mono text-[12.5px] leading-relaxed">{assembledPrompt}</div>
                </div>

                {missingParts.length > 0 && (
                  <div className="rounded-lg bg-[#FDEDE8] px-3.5 py-2 text-[12px] text-[#B83E22] flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      缺 {missingParts.map((m) => m.label).join('、')}：{missingParts[0].missingRisk}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 精简左右对照 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="modernize-card p-4 border border-[#FA896B]/35 bg-[#FFFDFC]">
              <div className="flex items-center gap-1.5 text-[#D95334] font-bold text-[14px]">
                <XCircle className="w-4 h-4" /> 普通裸 AI：表面打补丁
              </div>
              <p className="text-[12.5px] text-[#5A2D22] mt-1.5">
                加一句 `Math.min(100, rate)` 硬盖 150%，多余变量仍在，下次改需求照样炸。
              </p>
            </div>
            <div className="modernize-card p-4 border border-[#13DEB9]/45 bg-[#FAFFFE]">
              <div className="flex items-center gap-1.5 text-[#027A74] font-bold text-[14px]">
                <CheckCircle2 className="w-4 h-4" /> pstack：直接删掉根因
              </div>
              <p className="text-[12.5px] text-[#164E4A] mt-1.5">
                删掉冗余 `doneCount` 改由列表实时算，代码净删 3 行，以后永不失步。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: 看前后对比 + 真实 Diff */}
      {currentStep === 4 && (
        <div className="modernize-card p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 rounded-xl border border-[#EAEFF4] bg-white p-2">
              <img
                src="./images/doodle-proof.jpg"
                alt="不听嘴上修好，拍照交差"
                className="w-full h-auto rounded-lg block"
              />
            </div>
            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-[19px] font-bold text-[#2A3547]">
                4. 验收：150% 红灯 → 50% 绿灯
              </h3>
              <pre className="rounded-xl bg-[#2A3547] p-3.5 text-[#E6FFFA] font-mono text-[12px] leading-relaxed">
                {REAL_AFTER_TERMINAL}
              </pre>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border-2 border-[#FA896B]/40 p-1.5 bg-white">
              <img src="./images/lab-before-bug.png" alt="修前 150%" className="w-full h-auto rounded-lg block" />
            </div>
            <div className="rounded-xl border-2 border-[#13DEB9]/55 p-1.5 bg-white">
              <img src="./images/lab-after-fixed.png" alt="修后 50%" className="w-full h-auto rounded-lg block" />
            </div>
          </div>

          <pre className="rounded-xl bg-[#2A3547] p-4 text-[#E8F7FF] font-mono text-[12px] leading-relaxed overflow-x-auto">
            {REAL_GIT_DIFF}
          </pre>
        </div>
      )}

      {/* Step 5: 4 句救场口令 */}
      {currentStep === 5 && (
        <div className="modernize-card p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 rounded-xl border border-[#EAEFF4] bg-white p-2">
              <img
                src="./images/doodle-reviewers.jpg"
                alt="三个不同大师互相挑刺"
                className="w-full h-auto rounded-lg block"
              />
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-[19px] font-bold text-[#2A3547]">5. 卡壳时的 4 句救场口令</h3>
              <div className="grid grid-cols-2 gap-2">
                {PLAIN_RESCUE_LIST.map((item) => {
                  const isSel = item.id === rescueId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRescueId(item.id)}
                      className={`text-left px-3 py-2.5 rounded-xl border text-[12.5px] font-semibold flex items-center gap-2 cursor-pointer ${
                        isSel
                          ? 'bg-[#ECF2FF] border-[#5D87FF] text-[#2A3547]'
                          : 'bg-white border-[#EAEFF4] text-[#5A6A85]'
                      }`}
                    >
                      <LifeBuoy className="w-3.5 h-3.5 text-[#5D87FF] shrink-0" />
                      <span className="truncate">{item.situation}</span>
                    </button>
                  )
                })}
              </div>

              <div className="rounded-xl bg-[#2A3547] p-4 text-[#E6FFFA]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11.5px] text-[#49BEFF]">{activeRescue.result}</span>
                  <button
                    type="button"
                    onClick={() => copyText('s5', activeRescue.sayThis)}
                    className="inline-flex items-center gap-1 text-[11.5px] text-white/85 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 's5' ? <Check className="w-3.5 h-3.5 text-[#13DEB9]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 's5' ? '已复制' : '复制'}
                  </button>
                </div>
                <div className="font-mono text-[12.5px]">{activeRescue.sayThis}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[#EAEFF4]">
            {[
              { id: 'playbooks' as SectionId, title: 'Playbook 模拟器', icon: GitBranch, color: '#02B3A9' },
              { id: 'models' as SectionId, title: '三模型预算器', icon: Cpu, color: '#7C5CFC' },
              { id: 'architecture' as SectionId, title: '五层架构图', icon: Layers, color: '#5D87FF' },
              { id: 'skills' as SectionId, title: '59 技能词典', icon: BookOpen, color: '#FFAE1F' },
            ].map((nav) => {
              const Icon = nav.icon
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => onNavigate(nav.id)}
                  className="p-3.5 rounded-xl border border-[#EAEFF4] bg-white hover:border-[#5D87FF]/50 flex items-center gap-2.5 cursor-pointer"
                >
                  <Icon className="w-4 h-4 shrink-0" style={{ color: nav.color }} />
                  <span className="text-[13px] font-bold text-[#2A3547]">{nav.title}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 底部翻步栏 */}
      <div className="modernize-card px-5 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={currentStep === 1}
          onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] text-[13px] font-semibold border ${
            currentStep === 1
              ? 'border-[#EAEFF4] text-[#CBD5E1] cursor-not-allowed'
              : 'border-[#DFE5EF] text-[#2A3547] hover:bg-[#F2F6FA] cursor-pointer'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          上一步
        </button>

        <button
          type="button"
          onClick={handleCompleteAndNext}
          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[8px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[13px] font-semibold shadow-[0_4px_12px_rgba(93,135,255,0.28)] cursor-pointer"
        >
          {currentStep < 5 ? (
            <>
              下一步 <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              {isCurrentDone ? '已通关 5/5' : '标记通关'}
            </>
          )}
        </button>
      </div>
    </div>
  )
}
