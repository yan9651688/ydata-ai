import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Download,
  Layers,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Zap,
} from 'lucide-react'
import type { GithubSkillItem, GithubSkillsSnapshot, SectionId } from '../../types'
import { getLiveTracks, PLATFORM_TAGLINE } from '../../data/tracksRegistry'

interface PlatformHubViewProps {
  quickstartCompletedCount: number
  githubSnapshot: GithubSkillsSnapshot | null
  onEnterGithubSkills: (skillId?: string) => void
  onEnterCompare: (skillId?: string) => void
  onEnterPstack: (section?: SectionId) => void
}

function formatStars(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

/**
 * YDATA AI 技能工坊（SKILL STUDIO）总览主会场
 * - 严格对齐主站冰白 + 薰衣草 + 午夜蓝 + 钴蓝视觉体系
 * - 首屏直接打通：GitHub 热门技能自动同步 + pstack 工程施工手册 + 本地工具一键接通
 */
export function PlatformHubView({
  quickstartCompletedCount,
  githubSnapshot,
  onEnterGithubSkills,
  onEnterCompare,
  onEnterPstack,
}: PlatformHubViewProps) {
  const liveTracks = getLiveTracks()
  const featuredSkills: GithubSkillItem[] = (githubSnapshot?.skills ?? []).slice(0, 6)
  const totalGithubSkills = githubSnapshot?.totalSkills ?? 83

  return (
    <div className="space-y-7 animate-fade-up">
      {/* 1. 首屏 Hero：技能工坊定位 + 双主入口 */}
      <section className="modernize-card px-6 py-8 sm:px-10 sm:py-10 bg-gradient-to-br from-[#ece8ff]/75 via-white to-[#e9efff]/75 border border-[#ded7ff]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-[#ded7ff] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#3354f4]" />
              <span className="text-[11.5px] font-extrabold text-[#4b39c6] tracking-wider uppercase">
                SKILL STUDIO · 技能工坊
              </span>
              <span className="text-[#cfd5ee]">|</span>
              <span className="text-[12px] font-semibold text-[#151633]">
                AI 编程与 Agent 工作流中枢
              </span>
            </div>

            <h1 className="text-[28px] sm:text-[36px] font-extrabold text-[#151633] leading-[1.2] tracking-tight">
              把顶流 Agent 技能与工程纪律，
              <span className="text-[#3354f4]">一键装进本地工具</span>
            </h1>

            <p className="text-[15px] text-[#4c506b] leading-relaxed">{PLATFORM_TAGLINE}。</p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEnterGithubSkills()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#151633] hover:bg-[#262854] text-white text-[14px] font-semibold shadow-[0_12px_24px_-12px_rgba(21,22,51,0.56)] transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#b7c8ff]" />
                浏览 GitHub 热门技能（{totalGithubSkills}）
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onEnterCompare()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3354f4] hover:bg-[#2443d9] text-white text-[14px] font-semibold shadow-[0_10px_22px_-10px_rgba(51,84,244,0.55)] transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                模型试驾台
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onEnterPstack('overview')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#e9efff] text-[#3354f4] border border-[#cfd5ee] text-[14px] font-semibold transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                pstack 施工手册
              </button>
            </div>
          </div>

          {/* 右侧：YDATA 主力模型工作流直通卡 */}
          <div className="lg:w-[320px] rounded-2xl bg-white/95 border border-[#e4e7f6] p-4 space-y-3 shrink-0 shadow-[0_12px_28px_-16px_rgba(34,48,128,0.24)]">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#4b39c6]">
                本地工作流黄金搭档
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#e3f8ee] text-[#0f7b4b]">
                同账号直连
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['claude-opus-5.5', 'gpt-6.2-sol', 'deepseek-v4.1-flash'].map((m) => (
                <span
                  key={m}
                  className="font-mono text-[11.5px] font-bold px-2.5 py-1 rounded-lg bg-[#f5f6fe] text-[#151633] border border-[#e4e7f6]"
                >
                  {m}
                </span>
              ))}
            </div>
            <p className="text-[12.5px] text-[#4c506b] leading-relaxed">
              装完热门技能后，用 YDATA 桌面助手一键配好 Codex、Claude Code 与生图工具，直接开跑。
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <a
                href="/helper/"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#3354f4] hover:bg-[#2443d9] text-white text-[12.5px] font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                下载桌面助手
              </a>
              <a
                href="/dashboard"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#f5f6fe] hover:bg-[#e9efff] text-[#151633] text-[12.5px] font-semibold transition-colors"
              >
                控制台
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 三大核心板块并排展示 */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {liveTracks.map((track) => {
          const isGithub = track.id === 'github-skills'
          const isCompare = track.id === 'compare'
          return (
            <div
              key={track.id}
              className="modernize-card modernize-card-hover p-6 border border-[#e4e7f6] hover:border-[#b7c8ff] flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                  >
                    {isGithub ? (
                      <Sparkles className="w-5 h-5" />
                    ) : isCompare ? (
                      <Zap className="w-5 h-5" />
                    ) : (
                      <Layers className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className="text-[11.5px] font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                  >
                    {track.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-[20px] font-extrabold text-[#151633]">{track.title}</h2>
                  <p className="text-[14px] text-[#4c506b] mt-1.5 leading-relaxed">
                    {track.tagline}
                  </p>
                </div>

                {track.stats && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {track.stats.map((st) => (
                      <span
                        key={st}
                        className="text-[11.5px] font-semibold px-2.5 py-1 rounded-lg bg-[#f5f6fe] text-[#4c506b] border border-[#eceef9]"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {isGithub ? (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#eceef9]">
                  <button
                    type="button"
                    onClick={() => onEnterGithubSkills()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3354f4] hover:bg-[#2443d9] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    进入热门技能库
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[12px] font-semibold text-[#4c506b] tabular-nums">
                    已同步 {totalGithubSkills} 项
                  </span>
                </div>
              ) : isCompare ? (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#eceef9]">
                  <button
                    type="button"
                    onClick={() => onEnterCompare()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0f7b4b] hover:bg-[#0b633c] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    开始并排试驾
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[12px] font-semibold text-[#0f7b4b]">
                    登录自付 · 零等待
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#eceef9]">
                  <button
                    type="button"
                    onClick={() => onEnterPstack('overview')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#4b39c6] hover:bg-[#3c2ba8] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    打开施工手册
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEnterPstack('quickstart')}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#3354f4] hover:text-[#2443d9] transition-colors cursor-pointer"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    5 分钟实操 ({quickstartCompletedCount}/5)
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </section>

      {/* 3. 本周热门 GitHub Skills 精选速览（点击直开安装抽屉） */}
      {featuredSkills.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <div className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#4b39c6]">
                TRENDING ON GITHUB
              </div>
              <h2 className="text-[21px] font-extrabold text-[#151633] mt-0.5">
                高星热门技能 · 点开即装
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterGithubSkills()}
              className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#3354f4] hover:text-[#2443d9] cursor-pointer"
            >
              查看全部 {totalGithubSkills} 项
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredSkills.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onEnterGithubSkills(item.id)}
                className="modernize-card modernize-card-hover p-5 border border-[#e4e7f6] hover:border-[#b7c8ff] text-left flex flex-col justify-between gap-3.5 cursor-pointer group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#ece8ff] text-[#4b39c6]">
                      {item.sourceLabel}
                      <Star className="w-3 h-3 fill-current" />
                      {formatStars(item.repoStars)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0f7b4b]">
                      <ShieldCheck className="w-3 h-3" />
                      可直连安装
                    </span>
                  </div>
                  <div className="text-[16px] font-extrabold text-[#151633] group-hover:text-[#3354f4] transition-colors">
                    {item.zhTitle}
                  </div>
                  <p className="text-[13px] text-[#4c506b] line-clamp-2 leading-relaxed">
                    {item.zhSummary || item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#eceef9] text-[12px]">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#4c506b]">
                    <Cpu className="w-3.5 h-3.5 text-[#3354f4]" />
                    {item.recommendedModel}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#3354f4]">
                    <Terminal className="w-3.5 h-3.5" />
                    去安装
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
