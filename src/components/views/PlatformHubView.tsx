import {
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Github,
  Layers,
  MessageCircle,
  Rocket,
  Sparkles,
  Terminal,
} from 'lucide-react'
import type { ChangelogEntry, SectionId, TrackManifest } from '../../types'
import {
  getLiveTracks,
  getPlannedTracks,
  PLATFORM_BRAND,
  PLATFORM_SUBTITLE,
  PLATFORM_TAGLINE,
} from '../../data/tracksRegistry'
import { CHANGELOG_ENTRIES } from '../../data/changelogData'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  AUTHOR_WECHAT_QR,
} from '../../data/pstackData'

interface PlatformHubViewProps {
  quickstartCompletedCount: number
  onEnterPstack: (section?: SectionId) => void
  onEnterReading: (opts?: {
    year?: '全部' | '2026' | '2025' | '2024' | '2023' | '2022' | '经典'
    category?: '全部' | '财商' | '情商' | '智商' | '收藏'
  }) => void
  onSelectChangelogEntry: (entry: ChangelogEntry) => void
  onOpenWhatsNew: () => void
  onOpenWeChat: () => void
}

function TrackIcon({
  iconKey,
  className,
}: {
  iconKey: TrackManifest['iconKey']
  className?: string
}) {
  switch (iconKey) {
    case 'layers':
      return <Layers className={className} />
    case 'sparkles':
      return <Sparkles className={className} />
    case 'terminal':
      return <Terminal className={className} />
    case 'book':
    default:
      return <BookOpen className={className} />
  }
}

/**
 * YDATA AI · 深入浅出 AI 编程 — 综合教程与 Skill 学习站总站首页（专题广场）
 * 100% 消费 TRACKS_REGISTRY，未来新增上线板块自动并排展示，零硬编码。
 */
export function PlatformHubView({
  quickstartCompletedCount,
  onEnterPstack,
  onEnterReading,
  onSelectChangelogEntry,
  onOpenWhatsNew,
  onOpenWeChat,
}: PlatformHubViewProps) {
  const liveTracks = getLiveTracks()
  const plannedTracks = getPlannedTracks()
  const recentUpdates = CHANGELOG_ENTRIES.slice(0, 2)

  return (
    <div className="space-y-8 animate-fade-up">
      {/* 1. 总站首屏 Hero + 站内最新动态速览 */}
      <section className="modernize-card p-6 sm:p-8 bg-gradient-to-br from-[#ECF2FF]/80 via-white to-[#E6FFFA]/65 border border-[#5D87FF]/15">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#5D87FF]/20 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#13DEB9]" />
              <span className="text-[12px] font-extrabold text-[#5D87FF] tracking-wide">
                {PLATFORM_BRAND}
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[12px] font-semibold text-[#2A3547]">
                {PLATFORM_SUBTITLE}
              </span>
            </div>

            <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#2A3547] leading-[1.22] tracking-tight">
              把 AI 编程与 Skill 实战，
              <span className="text-[#5D87FF]">拆成人话手册</span>
            </h1>

            <p className="text-[14.5px] sm:text-[15.5px] text-[#5A6A85] leading-relaxed max-w-2xl">
              {PLATFORM_TAGLINE}。目前已上线 <strong className="text-[#2A3547]">pstack 施工手册</strong> 与{' '}
              <strong className="text-[#2A3547]">高赞长文研读</strong> 两大板块，持续每周迭代。
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEnterPstack('overview')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[14px] font-semibold shadow-[0_8px_18px_rgba(93,135,255,0.28)] transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                进入 pstack 施工手册
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onEnterReading()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-white hover:bg-[#E6F4FF] text-[#1677FF] border border-[#91CAFF] text-[14px] font-semibold transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                高赞长文研读
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onEnterPstack('quickstart')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#E6FFFA] hover:bg-[#d2fbf3] text-[#027A74] border border-[#13DEB9]/35 text-[14px] font-semibold transition-all cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                5 分钟马上动手试
                <span className="text-[11px] font-mono bg-white/85 px-1.5 py-0.5 rounded-full">
                  {quickstartCompletedCount >= 5 ? '✓ 5/5' : `${quickstartCompletedCount}/5`}
                </span>
              </button>
            </div>
          </div>

          {/* 右侧：站内最近上新快报 */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white/95 border border-[#EAEFF4] p-4 sm:p-5 shadow-[0_8px_24px_rgba(42,53,71,0.05)]">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EAEFF4]">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#2A3547]">
                  <Bell className="w-4 h-4 text-[#5D87FF]" />
                  最近更新动态
                </div>
                <button
                  type="button"
                  onClick={onOpenWhatsNew}
                  className="text-[12px] font-semibold text-[#5D87FF] hover:underline cursor-pointer"
                >
                  查看全部 →
                </button>
              </div>

              <div className="divide-y divide-[#EAEFF4]">
                {recentUpdates.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectChangelogEntry(item)}
                    className="w-full text-left py-3 first:pt-3 last:pb-0.5 group cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: item.tagBg, color: item.tagColor }}
                      >
                        {item.tag}
                      </span>
                      <span className="text-[11px] font-mono text-[#7C8FAC]">{item.date}</span>
                    </div>
                    <div className="text-[13px] font-bold text-[#2A3547] group-hover:text-[#5D87FF] mt-1.5 leading-snug transition-colors">
                      {item.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 已上线实战板块（数据驱动，现为 pstack，后续新板块上线自动加入） */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[20px] font-extrabold text-[#2A3547]">已上线实战板块</h2>
            <p className="text-[13px] text-[#5A6A85] mt-0.5">
              每个已上线板块均经真实工具跑通，配齐实操步骤与可直接检索的源码清单
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {liveTracks.map((track) => {
            const isReading = track.id === 'reading'
            return (
              <div
                key={track.id}
                className="modernize-card p-6 sm:p-7 border border-[#5D87FF]/20 hover:border-[#5D87FF]/45 transition-all"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-[11.5px] font-bold px-2.5 py-1 rounded-full"
                        style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {track.badge}
                      </span>
                      <span className="text-[12px] text-[#7C8FAC]">
                        {isReading
                          ? '宁缺毋滥严滤 · 按需极简拆解抽屉'
                          : '适配 Google Antigravity 与 Codex CLI'}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[22px] font-extrabold text-[#2A3547]">{track.title}</h3>
                      <p
                        className="text-[14px] font-semibold mt-1"
                        style={{ color: track.accentColor }}
                      >
                        {track.tagline}
                      </p>
                      <p className="text-[13.5px] text-[#5A6A85] mt-2 leading-relaxed">
                        {track.description}
                      </p>
                    </div>

                    {track.stats && (
                      <div className="flex flex-wrap gap-2">
                        {track.stats.map((s) => (
                          <span
                            key={s}
                            className="text-[12px] font-semibold px-3 py-1 rounded-lg bg-[#F6F9FC] border border-[#EAEFF4] text-[#2A3547]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 板块内直达快捷入口 */}
                    {isReading ? (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onEnterReading()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#1677FF] hover:bg-[#4096FF] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          开始极简研读
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterReading({ year: '2026' })}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#E6F4FF] hover:text-[#1677FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          2026 最新精选
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterReading({ category: '财商' })}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#E6F4FF] hover:text-[#1677FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          财商
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterReading({ category: '情商' })}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#E6F4FF] hover:text-[#1677FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          情商
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterReading({ category: '智商' })}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#E6F4FF] hover:text-[#1677FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          智商
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onEnterPstack('overview')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[9px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          打开专题首页
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterPstack('quickstart')}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#ECF2FF] hover:text-[#5D87FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          5 分钟跟着做
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterPstack('playbooks')}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#ECF2FF] hover:text-[#5D87FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          需求匹配流程
                        </button>
                        <button
                          type="button"
                          onClick={() => onEnterPstack('skills')}
                          className="px-3.5 py-2 rounded-[9px] bg-[#F2F6FA] hover:bg-[#ECF2FF] hover:text-[#5D87FF] text-[#2A3547] text-[13px] font-semibold transition-colors cursor-pointer"
                        >
                          60 个技能速查
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 右侧：板块视觉预览 */}
                  {isReading ? (
                    <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => onEnterReading({ year: '2026' })}
                        className="rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] p-4 hover:border-[#1677FF]/45 hover:bg-white transition-all text-left cursor-pointer group"
                      >
                        <div className="text-[11px] font-semibold text-[#1677FF] mb-1">按年份分桶</div>
                        <div className="text-[18px] font-extrabold text-[#2A3547] group-hover:text-[#1677FF]">
                          2022 ~ 2026
                        </div>
                        <div className="text-[12px] text-[#5A6A85] mt-1.5 leading-relaxed">
                          含 81 篇 ChatGPT 诞生前经典纯人类高赞长文
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterReading()}
                        className="rounded-xl border border-[#EAEFF4] bg-[#F8FAFC] p-4 hover:border-[#1677FF]/45 hover:bg-white transition-all text-left cursor-pointer group"
                      >
                        <div className="text-[11px] font-semibold text-[#027A74] mb-1">极简阅读哲学</div>
                        <div className="text-[18px] font-extrabold text-[#2A3547] group-hover:text-[#1677FF]">
                          拆解按需展开
                        </div>
                        <div className="text-[12px] text-[#5A6A85] mt-1.5 leading-relaxed">
                          默认专注正文，点击抽屉查看骨架、技法与笔记
                        </div>
                      </button>
                    </div>
                  ) : (
                    <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => onEnterPstack('overview')}
                        className="rounded-xl border border-[#EAEFF4] bg-white p-2.5 hover:border-[#5D87FF]/45 transition-all text-left cursor-pointer group"
                      >
                        <img
                          src="./images/doodle-toolbox.jpg"
                          alt="平时盖着工具箱，按需拿取"
                          className="w-full h-[112px] object-contain rounded-lg"
                        />
                        <div className="text-[12px] font-bold text-[#2A3547] group-hover:text-[#5D87FF] mt-2 truncate">
                          59/60 技能默认静默
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterPstack('quickstart')}
                        className="rounded-xl border border-[#EAEFF4] bg-white p-2.5 hover:border-[#5D87FF]/45 transition-all text-left cursor-pointer group"
                      >
                        <img
                          src="./images/doodle-proof.jpg"
                          alt="拍照验真，拿实测证据交差"
                          className="w-full h-[112px] object-contain rounded-lg"
                        />
                        <div className="text-[12px] font-bold text-[#2A3547] group-hover:text-[#5D87FF] mt-2 truncate">
                          修完拿真实证据交差
                        </div>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. 正在打磨的新板块（路线图预告：只讲实干内容，不制造空白死页） */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-[20px] font-extrabold text-[#2A3547]">即将上线的新板块</h2>
            <p className="text-[13px] text-[#5A6A85] mt-0.5">
              内容按“真机跑通 + 小白看懂”标准逐个打磨上线，上线后会通过顶栏「更新动态」自动通知
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenWeChat}
            className="text-[13px] font-semibold text-[#5D87FF] hover:underline cursor-pointer"
          >
            想先看哪个专题？微信告诉我 →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plannedTracks.map((track) => (
            <div
              key={track.id}
              className="modernize-card p-5 flex flex-col justify-between bg-white/90"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: track.accentBg, color: track.accentColor }}
                  >
                    <TrackIcon iconKey={track.iconKey} className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#F2F6FA] text-[#5A6A85]">
                    <Clock className="w-3 h-3" />
                    {track.estimatedNote ?? track.badge}
                  </span>
                </div>

                <h3 className="text-[16.5px] font-extrabold text-[#2A3547] leading-snug">
                  {track.title}
                </h3>
                <p className="text-[12.5px] text-[#5A6A85] mt-1.5 leading-relaxed">
                  {track.tagline}
                </p>

                {track.plannedTopics && (
                  <ul className="mt-4 pt-3.5 border-t border-[#EAEFF4] space-y-2">
                    {track.plannedTopics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2 text-[12.5px] text-[#475569] leading-relaxed"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: track.accentColor }}
                        />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#EAEFF4] flex items-center justify-between gap-2">
                <span className="text-[11.5px] text-[#7C8FAC]">打磨完成后自动推送</span>
                <button
                  type="button"
                  onClick={onOpenWeChat}
                  className="text-[12px] font-semibold text-[#5D87FF] hover:text-[#4570EA] cursor-pointer"
                >
                  催更 / 提建议
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. 站点共建与作者交流卡片 */}
      <section className="modernize-card p-5 sm:p-6 bg-[#FAFBFD] border border-[#EAEFF4]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenWeChat}
              title="点击放大微信二维码"
              className="w-14 h-14 rounded-xl bg-white p-1.5 border border-[#DFE5EF] shrink-0 hover:scale-105 transition-transform cursor-pointer overflow-hidden"
            >
              <img
                src={AUTHOR_WECHAT_QR}
                alt={`${AUTHOR_NAME} 微信二维码`}
                className="w-full h-full object-cover rounded"
              />
            </button>
            <div>
              <div className="text-[15px] font-extrabold text-[#2A3547]">
                作者：{AUTHOR_NAME}（@{AUTHOR_GITHUB_HANDLE}）
              </div>
              <p className="text-[13px] text-[#5A6A85] mt-0.5">
                持续把一线 AI 编程工具、高频 Skill 与排障经验整理成免费中文教程。欢迎扫码交流或提交你想看的主题。
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={AUTHOR_GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[#2A3547] hover:bg-[#1E293B] text-white text-[12.5px] font-semibold transition-colors"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <button
              type="button"
              onClick={onOpenWeChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[#5D87FF] hover:bg-[#4570EA] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              加微信交流
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
