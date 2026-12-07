import {
  ArrowRight,
  ExternalLink,
  Github,
  Rocket,
  Terminal,
} from 'lucide-react'
import type { SectionId } from '../../types'
import {
  CodeGrowthSparklineCard,
  ContextPurityDonutCard,
  DomainOverviewBarChart,
} from '../charts/ModernizeCharts'
import {
  AUTHOR_GITHUB_HANDLE,
  AUTHOR_GITHUB_URL,
  AUTHOR_NAME,
  AUTHOR_WECHAT_QR,
  PROJECT_REPO_URL,
} from '../../data/pstackData'
import { DOODLE_CONCEPTS, type HarnessId } from '../../data/quickstartData'

interface OverviewDashboardProps {
  onNavigate: (id: SectionId) => void
  onStartHarnessLab: (harness: HarnessId) => void
  onOpenWeChat: () => void
}

/**
 * 极简降噪版首页总览：
 * 去掉重复引导条与多余段落，做到“一屏看图、一句话懂、两点即实操”
 */
export function OverviewDashboard({
  onNavigate,
  onStartHarnessLab,
  onOpenWeChat,
}: OverviewDashboardProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      {/* 1. 极简首屏 Hero：1 句定位 + 双 Harness 等权重入口 + 修前/修后视觉对比 */}
      <div className="modernize-card p-6 bg-gradient-to-r from-[#e9efff]/85 via-white to-[#E6FFFA]/75 border border-[#3354f4]/15">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-7 space-y-3">
            <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[#151633] tracking-tight leading-snug">
              给 AI 一套施工手册，少写垃圾代码
            </h2>
            <p className="text-[14.5px] text-[#475569]">
              先复现报错，再找根因，修完拿证据交差。选你顺手的工具 5 分钟跑通：
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartHarnessLab('antigravity')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] bg-[#3354f4] hover:bg-[#2443d9] text-white text-[13.5px] font-semibold shadow-[0_6px_16px_rgba(93,135,255,0.3)] transition-all cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                Google Antigravity 实操
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onStartHarnessLab('codex')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[9px] bg-[#02B3A9] hover:bg-[#02968E] text-white text-[13.5px] font-semibold shadow-[0_6px_16px_rgba(2,179,169,0.28)] transition-all cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                Codex CLI 实操
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 右侧：修前/修后一眼对比 */}
          <div className="xl:col-span-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#FA896B]/40 p-1.5 bg-white shadow-xs">
              <img
                src="./images/lab-before-bug.png"
                alt="修前：完成率 150%"
                className="w-full h-auto rounded-lg block"
              />
              <div className="text-[11.5px] font-bold text-[#D95334] text-center pt-1.5 pb-0.5">
                修前：150% 报错
              </div>
            </div>
            <div className="rounded-xl border border-[#13DEB9]/50 p-1.5 bg-white shadow-xs">
              <img
                src="./images/lab-after-fixed.png"
                alt="修后：完成率 50%"
                className="w-full h-auto rounded-lg block"
              />
              <div className="text-[11.5px] font-bold text-[#027A74] text-center pt-1.5 pb-0.5">
                修后：50% 净删 3 行
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 四张 Codex CLI 手绘涂鸦速懂卡（一图配两短句） */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {DOODLE_CONCEPTS.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onNavigate(card.targetSection)}
            className="modernize-card modernize-card-hover overflow-hidden text-left flex flex-col cursor-pointer group"
          >
            <div className="bg-white border-b border-[#e4e7f6] p-2.5">
              <img
                src={card.image}
                alt={card.title}
                className="w-full h-[196px] sm:h-[212px] object-contain rounded-lg block"
              />
            </div>
            <div className="px-5 py-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[15.5px] font-bold text-[#151633] group-hover:text-[#3354f4] transition-colors">
                  {card.title}
                </h3>
                <p className="text-[12.5px] text-[#4c506b] mt-0.5 truncate">{card.plainDesc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#3354f4] shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        ))}
      </div>

      {/* 3. 核心数据面板（8/4 Modernize 布局） */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-8">
          <DomainOverviewBarChart />
        </div>
        <div className="xl:col-span-4 flex flex-col gap-6 justify-between">
          <ContextPurityDonutCard />
          <CodeGrowthSparklineCard />
        </div>
      </div>

      {/* 4. 紧凑作者名片 */}
      <div className="modernize-card px-6 py-5 bg-gradient-to-r from-white to-[#e9efff]/45 border border-[#e4e7f6] flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-2 text-center sm:text-left">
          <h3 className="text-[18px] font-bold text-[#151633]">
            作者：{AUTHOR_NAME}（@{AUTHOR_GITHUB_HANDLE}）
          </h3>
          <p className="text-[13px] text-[#4c506b]">
            交流 Google Antigravity、Codex 与 AI 工程实战，欢迎点 Star 或扫码加微信。
          </p>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
            <a
              href={AUTHOR_GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] bg-[#151633] hover:bg-[#1E293B] text-white text-[12.5px] font-semibold"
            >
              <Github className="w-3.5 h-3.5" />
              github.com/{AUTHOR_GITHUB_HANDLE}
            </a>
            <a
              href={PROJECT_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[8px] bg-[#e9efff] hover:bg-[#dce7ff] text-[#3354f4] text-[12.5px] font-semibold"
            >
              仓库源码
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenWeChat}
          className="group shrink-0 bg-white rounded-xl p-2 border border-[#cfd5ee] shadow-xs hover:border-[#3354f4]/50 transition-all cursor-pointer flex flex-col items-center"
        >
          <img
            src={AUTHOR_WECHAT_QR}
            alt={`${AUTHOR_NAME} 微信二维码`}
            className="w-[116px] h-auto rounded-lg block"
          />
          <span className="mt-1.5 text-[11px] font-semibold text-[#4c506b] group-hover:text-[#3354f4]">
            扫码加微信
          </span>
        </button>
      </div>
    </div>
  )
}
