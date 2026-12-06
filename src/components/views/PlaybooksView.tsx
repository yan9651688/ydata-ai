import { useEffect, useMemo, useState } from 'react'
import { ExternalLink, GitBranch, Play, Sparkles, Wand2 } from 'lucide-react'
import { PLAYBOOKS, PLAYBOOK_GROUP_LABELS } from '../../data/playbooksData'
import { PlainEnglishIntro } from '../layout/PlainEnglishIntro'
import type { PlaybookGroup } from '../../types'

interface PlaybooksViewProps {
  initialPlaybookId?: string
  onGoQuickstart?: () => void
}

const PRESET_SCENARIOS = [
  '页面空闲时每 750ms 莫名往下滚动漂移，先复现再修根因',
  '今晚睡觉前把这 4 个独立 PR 自动做完、验证并直接合并',
  '给多租户计费系统加一个新功能，要先画数据形状再开发',
  '刚抓了一份 Chrome cpuprofile 火焰图，帮我查为什么渲染卡顿',
  '代码重构完准备开 PR，还要把之前失败的 CI 和审查评论全部修绿',
  '并行跑了十几个代理后磁盘快满了，安全清理一下废弃 worktree',
]

/**
 * 22 套 Playbook 引擎 + 交互式场景路由模拟器
 */
export function PlaybooksView({ initialPlaybookId, onGoQuickstart }: PlaybooksViewProps) {
  const [groupFilter, setGroupFilter] = useState<'all' | PlaybookGroup>('all')
  const [selectedId, setSelectedId] = useState<string>(initialPlaybookId || 'bug-fix')
  const [simInput, setSimInput] = useState('')

  useEffect(() => {
    if (initialPlaybookId) {
      setSelectedId(initialPlaybookId)
      setGroupFilter('all')
    }
  }, [initialPlaybookId])

  // 根据输入文本实时推演最匹配的 Playbook
  const simulatedMatch = useMemo(() => {
    const q = simInput.trim().toLowerCase()
    if (!q) return null
    let best = PLAYBOOKS[0]
    let bestScore = -1

    for (const pb of PLAYBOOKS) {
      let score = 0
      for (const kw of pb.sampleKeywords) {
        if (q.includes(kw.toLowerCase())) score += 4
      }
      if (q.includes(pb.id.toLowerCase())) score += 6
      if (pb.zhTitle.toLowerCase().includes(q)) score += 3
      if (pb.triggerScenario.toLowerCase().includes(q)) score += 2
      if (score > bestScore) {
        bestScore = score
        best = pb
      }
    }
    return bestScore > 0 ? best : PLAYBOOKS.find((p) => p.id === 'feature')!
  }, [simInput])

  const filteredList = useMemo(() => {
    return groupFilter === 'all'
      ? PLAYBOOKS
      : PLAYBOOKS.filter((p) => p.group === groupFilter)
  }, [groupFilter])

  const activePb =
    PLAYBOOKS.find((p) => p.id === selectedId) ?? filteredList[0] ?? PLAYBOOKS[0]
  const activeGroupMeta = PLAYBOOK_GROUP_LABELS[activePb.group]

  return (
    <div className="space-y-6 animate-fade-up">
      <PlainEnglishIntro
        headline="一句话看懂：不用背 22 套流程名，打一句真实需求，看总管给你选哪套。"
        onGoQuickstart={onGoQuickstart}
      />
      {/* 交互式 Playbook 路由模拟器 */}
      <div className="modernize-card p-6 bg-gradient-to-r from-[#ECF2FF]/75 via-white to-[#E6FFFA]/60 border border-[#5D87FF]/20">
        <div className="flex items-center gap-2 text-[#5D87FF] text-[12px] font-bold uppercase tracking-wider">
          <Wand2 className="w-4 h-4" />
          交互模拟器 · 看看 /poteto-mode 会如何路由你的任务
        </div>
        <h2 className="text-[20px] font-bold text-[#2A3547] mt-1.5">
          Playbook 意图路由推演器
        </h2>
        <p className="text-[13px] text-[#5A6A85] mt-0.5">
          输入任意开发需求或点击下方示例，实时观察中枢如何命中 22 套流程中的唯一最佳 Playbook：
        </p>

        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <input
            value={simInput}
            onChange={(e) => setSimInput(e.target.value)}
            placeholder="例如：帮我通宵把这几个 PR 修绿并合并 / 排查空闲 CPU 飙高 / 先做个原型对比两种交互..."
            className="flex-1 px-4 py-2.5 rounded-[9px] bg-white border border-[#DFE5EF] text-[13.5px] text-[#2A3547] focus:outline-none focus:border-[#5D87FF]"
          />
          {simulatedMatch && (
            <button
              type="button"
              onClick={() => {
                setGroupFilter('all')
                setSelectedId(simulatedMatch.id)
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[9px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[13px] font-semibold cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              锁定命中：{simulatedMatch.id}
            </button>
          )}
        </div>

        {/* 一键预设场景 */}
        <div className="flex flex-wrap gap-2 mt-3">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setSimInput(preset)
                const q = preset.toLowerCase()
                let best = PLAYBOOKS[0]
                let bestScore = -1
                for (const pb of PLAYBOOKS) {
                  let score = 0
                  for (const kw of pb.sampleKeywords) {
                    if (q.includes(kw.toLowerCase())) score += 4
                  }
                  if (score > bestScore) {
                    bestScore = score
                    best = pb
                  }
                }
                if (bestScore > 0) {
                  setGroupFilter('all')
                  setSelectedId(best.id)
                }
              }}
              className="text-[11.5px] px-3 py-1 rounded-full bg-white border border-[#DFE5EF] text-[#5A6A85] hover:border-[#5D87FF] hover:text-[#5D87FF] transition-colors cursor-pointer"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* 推演命中结果条 */}
        {simulatedMatch && (
          <div className="mt-4 p-4 rounded-xl bg-white border border-[#5D87FF]/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#ECF2FF] text-[#5D87FF] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[13.5px] font-bold text-[#2A3547]">
                  路由命中：<span className="font-mono text-[#5D87FF]">{simulatedMatch.id}</span> ·{' '}
                  {simulatedMatch.zhTitle}
                </div>
                <div className="text-[12.5px] text-[#5A6A85] mt-0.5">
                  将自动联动技能：
                  <span className="font-mono text-[#02B3A9] font-semibold ml-1">
                    {simulatedMatch.skillsInvoked.map((s) => `/${s}`).join('  ')}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[12px] text-[#5A6A85] bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#EAEFF4]">
              强制证据：{simulatedMatch.evidenceRequired}
            </div>
          </div>
        )}
      </div>

      {/* 分类过滤 */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGroupFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer transition-colors ${
            groupFilter === 'all'
              ? 'bg-[#5D87FF] text-white'
              : 'bg-white text-[#5A6A85] border border-[#EAEFF4] hover:border-[#5D87FF]'
          }`}
        >
          全部 22 套 Playbooks
        </button>
        {(Object.keys(PLAYBOOK_GROUP_LABELS) as PlaybookGroup[]).map((g) => {
          const meta = PLAYBOOK_GROUP_LABELS[g]
          const count = PLAYBOOKS.filter((p) => p.group === g).length
          const isActive = groupFilter === g
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold cursor-pointer transition-colors ${
                isActive
                  ? 'text-white'
                  : 'bg-white text-[#5A6A85] border border-[#EAEFF4] hover:bg-[#F6F9FC]'
              }`}
              style={isActive ? { backgroundColor: meta.color } : undefined}
            >
              {meta.label} ({count})
            </button>
          )
        })}
      </div>

      {/* Master-Detail 22 Playbook 详情览 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 modernize-card p-3 max-h-[600px] overflow-y-auto sidebar-scroll space-y-1">
          {filteredList.map((pb) => {
            const isSel = activePb.id === pb.id
            const gMeta = PLAYBOOK_GROUP_LABELS[pb.group]
            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setSelectedId(pb.id)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-[#ECF2FF]/80 border-[#5D87FF]/40'
                    : 'bg-white border-transparent hover:bg-[#F6F9FC]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-[13px] font-bold ${
                      isSel ? 'text-[#5D87FF]' : 'text-[#2A3547]'
                    }`}
                  >
                    {pb.id}
                  </span>
                  <span className="text-[11px] font-mono text-[#7C8FAC] tabular-nums">
                    {pb.words} 词
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <span className="text-[12.5px] text-[#5A6A85] truncate">{pb.zhTitle}</span>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    style={{ backgroundColor: gMeta.bg, color: gMeta.color }}
                  >
                    {gMeta.label}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-7 modernize-card p-6 space-y-5 lg:sticky lg:top-[90px]">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EAEFF4]">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: activeGroupMeta.bg, color: activeGroupMeta.color }}
                >
                  {activeGroupMeta.label}
                </span>
                <span className="text-[12px] font-mono text-[#7C8FAC]">{activePb.words} 英文词</span>
              </div>
              <h3 className="text-[22px] font-extrabold text-[#2A3547] mt-2 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-[#5D87FF]" />
                {activePb.zhTitle}
              </h3>
              <div className="font-mono text-[13px] text-[#5D87FF] mt-0.5">
                playbooks/{activePb.id}.md
              </div>
            </div>

            <a
              href={activePb.githubPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5D87FF] bg-[#ECF2FF] hover:bg-[#dce7ff] px-3 py-1.5 rounded-[7px]"
            >
              阅读原流程文件
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-xl bg-[#FAFBFD] border border-[#EAEFF4] p-4">
            <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#7C8FAC]">
              典型触发场景
            </div>
            <p className="text-[13.5px] text-[#2A3547] mt-1 font-medium leading-relaxed">
              {activePb.triggerScenario}
            </p>
          </div>

          <div>
            <div className="text-[12px] font-bold uppercase tracking-wider text-[#5D87FF] mb-2.5">
              标准执行步骤（原样写入 Todo 清单）
            </div>
            <ol className="space-y-2.5">
              {activePb.steps.map((st, idx) => (
                <li
                  key={st}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#EAEFF4]"
                >
                  <span className="w-6 h-6 rounded-full bg-[#ECF2FF] text-[#5D87FF] text-[12px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-[13.5px] text-[#2A3547] leading-relaxed">{st}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl border border-[#EAEFF4] p-4">
              <div className="text-[11.5px] font-bold text-[#7C8FAC] mb-2">联动调用的子技能</div>
              <div className="flex flex-wrap gap-1.5">
                {activePb.skillsInvoked.map((s) => (
                  <span
                    key={s}
                    className="font-mono text-[12px] font-semibold px-2.5 py-1 rounded-md bg-[#ECF2FF] text-[#5D87FF]"
                  >
                    /{s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#13DEB9]/40 bg-[#E6FFFA]/45 p-4">
              <div className="text-[11.5px] font-bold text-[#027A74] mb-1">
                完工必备验证证据
              </div>
              <p className="text-[12.5px] text-[#2A3547] leading-relaxed">
                {activePb.evidenceRequired}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
