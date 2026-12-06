import { useState } from 'react'
import { ArrowUpRight, Code2, ShieldCheck } from 'lucide-react'
import { DOMAIN_METRICS, EVOLUTION_TIMELINE } from '../../data/pstackData'
import { PLAYBOOKS } from '../../data/playbooksData'

/**
 * 精准复刻 Modernize Dashboard "Sales Overview" 风格的双序列圆角柱状图
 * 支持在“7 大技能能力域”与“核心 Playbook 复杂度”两种视角间交互切换
 */
export function DomainOverviewBarChart() {
  const [mode, setMode] = useState<'domains' | 'playbooks'>('domains')
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const domainSeries = DOMAIN_METRICS.map((d) => ({
    label: d.shortLabel,
    fullLabel: d.label,
    primaryVal: Math.min(100, d.skillCount * 4 + 12),
    secondaryVal: d.weightScore,
    primaryText: `${d.skillCount} 个技能`,
    secondaryText: `工程密度 ${d.weightScore}/100`,
    note: d.highlight,
  }))

  const topPlaybooks = [...PLAYBOOKS]
    .sort((a, b) => b.words - a.words)
    .slice(0, 7)
    .map((p) => ({
      label: p.id.replace('autopilot-', 'auto-').slice(0, 10),
      fullLabel: `${p.id} · ${p.zhTitle}`,
      primaryVal: Math.round((p.words / 1250) * 100),
      secondaryVal: Math.min(100, p.steps.length * 20 + p.skillsInvoked.length * 10),
      primaryText: `${p.words} 词`,
      secondaryText: `${p.steps.length} 步骤 / ${p.skillsInvoked.length} 联动技能`,
      note: p.triggerScenario,
    }))

  const items = mode === 'domains' ? domainSeries : topPlaybooks
  const activeItem = hoveredIdx !== null ? items[hoveredIdx] : null

  return (
    <div className="modernize-card p-6 h-full flex flex-col justify-between">
      {/* 卡片头部 */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[18px] font-semibold text-[#2A3547] tracking-tight">
            pstack 的 60 个工具都用来干嘛？
          </h3>
          <p className="text-[13px] text-[#5A6A85] mt-0.5">
            {mode === 'domains'
              ? '按 7 大日常研发环节分布，鼠标放柱子上看人话说明'
              : '最常用的 7 套复杂施工流程，对比步骤数与联动工具'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 text-[12px] text-[#5A6A85]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5D87FF]" />
              {mode === 'domains' ? '技能规模' : '流程词数'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#49BEFF]" />
              {mode === 'domains' ? '工程密度' : '联动强度'}
            </span>
          </div>

          <select
            aria-label="切换图表维度"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as 'domains' | 'playbooks')
              setHoveredIdx(null)
            }}
            className="text-[12.5px] font-medium text-[#2A3547] bg-white border border-[#DFE5EF] rounded-lg pl-3 pr-7 py-1.5 focus:outline-none focus:border-[#5D87FF] cursor-pointer min-w-[148px]"
          >
            <option value="domains">按 7 大能力域</option>
            <option value="playbooks">Top 7 复杂 Playbook</option>
          </select>
        </div>
      </div>

      {/* SVG 双序列圆角柱状图 */}
      <div className="relative w-full">
        <svg viewBox="0 0 680 260" className="w-full h-auto overflow-visible">
          {/* 水平虚线网格 */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = 220 - (tick / 100) * 185
            return (
              <g key={tick}>
                <line
                  x1="36"
                  y1={y}
                  x2="664"
                  y2={y}
                  stroke="#EAEFF4"
                  strokeDasharray={tick === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x="26"
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#7C8FAC] text-[11px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            )
          })}

          {/* 分组圆角柱体 */}
          {items.map((item, idx) => {
            const slotWidth = (664 - 44) / items.length
            const cx = 44 + slotWidth * idx + slotWidth / 2
            const h1 = Math.max(12, (item.primaryVal / 100) * 185)
            const h2 = Math.max(12, (item.secondaryVal / 100) * 185)
            const isHovered = hoveredIdx === idx

            return (
              <g
                key={item.label}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* 悬停背景列 */}
                <rect
                  x={cx - slotWidth * 0.4}
                  y={24}
                  width={slotWidth * 0.8}
                  height={196}
                  rx="8"
                  fill={isHovered ? '#F6F9FC' : 'transparent'}
                />
                {/* 主系列柱（钴蓝 #5D87FF） */}
                <rect
                  x={cx - 14}
                  y={220 - h1}
                  width="11"
                  height={h1}
                  rx="5.5"
                  fill="#5D87FF"
                  opacity={hoveredIdx === null || isHovered ? 0.92 : 0.45}
                  className="transition-all duration-300"
                />
                {/* 次系列柱（天青 #49BEFF） */}
                <rect
                  x={cx + 3}
                  y={220 - h2}
                  width="11"
                  height={h2}
                  rx="5.5"
                  fill="#49BEFF"
                  opacity={hoveredIdx === null || isHovered ? 0.92 : 0.45}
                  className="transition-all duration-300"
                />
                {/* X 轴标签 */}
                <text
                  x={cx}
                  y={242}
                  textAnchor="middle"
                  className={`text-[11.5px] transition-colors ${
                    isHovered ? 'fill-[#5D87FF] font-semibold' : 'fill-[#5A6A85]'
                  }`}
                >
                  {item.label}
                </text>
              </g>
            )
          })}
        </svg>

        {/* 底部实时信息提示栏（替代抖动浮窗，阅读更稳） */}
        <div className="mt-3 px-4 py-2.5 rounded-lg bg-[#F6F9FC] border border-[#EAEFF4] flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
          {activeItem ? (
            <>
              <div className="flex items-center gap-2 font-semibold text-[#2A3547]">
                <span className="w-2 h-2 rounded-full bg-[#5D87FF]" />
                {activeItem.fullLabel}
              </div>
              <div className="flex items-center gap-3 text-[#5A6A85]">
                <span className="text-[#5D87FF] font-medium">{activeItem.primaryText}</span>
                <span>·</span>
                <span className="text-[#23AFDB] font-medium">{activeItem.secondaryText}</span>
                <span className="hidden md:inline text-[#7C8FAC]">— {activeItem.note}</span>
              </div>
            </>
          ) : (
            <div className="text-[#5A6A85] flex items-center justify-between w-full">
              <span>将鼠标移到任意柱体上，查看该模块的源码体量与核心职责</span>
              <span className="font-mono text-[12px] text-[#5D87FF] font-medium">
                总计 60 Skills · 30,174 词
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * 精准复刻 Modernize "Yearly Breakup" KPI + Donut 甜甜圈卡片
 */
export function ContextPurityDonutCard() {
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const ratio = 59 / 60
  const dashOffset = circumference * (1 - ratio)

  return (
    <div className="modernize-card p-5 flex items-center justify-between gap-3">
      <div className="space-y-2 min-w-0">
        <h3 className="text-[15.5px] font-semibold text-[#2A3547] whitespace-nowrap">
          平时盖着工具箱（不占脑容量）
        </h3>
        <div className="text-[28px] font-bold text-[#2A3547] tracking-tight tabular-nums leading-none">
          59 <span className="text-[15px] font-medium text-[#7C8FAC]">/ 60</span>
        </div>
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-5 h-5 rounded-full bg-[#E6FFFA] text-[#02B3A9] inline-flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
          <span className="text-[12.5px] font-semibold text-[#2A3547] tabular-nums">98.3%</span>
          <span className="text-[12px] text-[#5A6A85]">按需掏出，平时静默</span>
        </div>
        <div className="flex items-center gap-3 pt-0.5 text-[11.5px] text-[#5A6A85] whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#5D87FF] shrink-0" />
            显式路由 (59)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#ECF2FF] border border-[#5D87FF]/40 shrink-0" />
            自动 (1)
          </span>
        </div>
      </div>

      {/* Donut 环形图 */}
      <div className="relative w-[84px] h-[84px] shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-[84px] h-[84px] -rotate-90">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#ECF2FF"
            strokeWidth="12"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#5D87FF"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <ShieldCheck className="w-5 h-5 text-[#5D87FF] absolute" />
      </div>
    </div>
  )
}

/**
 * 精准复刻 Modernize "Monthly Earnings" KPI + 底部贴边平滑面积 Sparkline 卡片
 */
export function CodeGrowthSparklineCard() {
  return (
    <div className="modernize-card overflow-hidden flex flex-col justify-between">
      <div className="p-5 pb-3 flex items-start justify-between gap-2">
        <div className="space-y-2 min-w-0">
          <h3 className="text-[15.5px] font-semibold text-[#2A3547] whitespace-nowrap">
            把规矩写成硬代码（不靠自觉）
          </h3>
          <div className="text-[26px] font-bold text-[#2A3547] tracking-tight tabular-nums leading-none whitespace-nowrap">
            22,236 <span className="text-[12.5px] font-medium text-[#7C8FAC]">行脚本</span>
          </div>
          <div className="flex items-center gap-1.5 pt-0.5 whitespace-nowrap">
            <span className="w-5 h-5 rounded-full bg-[#E6FFFA] text-[#02B3A9] inline-flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
            <span className="text-[12.5px] font-semibold text-[#2A3547] tabular-nums">+217%</span>
            <span className="text-[12px] text-[#5A6A85]">靠程序验真，不靠猜</span>
          </div>
        </div>

        {/* Modernize 标志性悬浮圆形天青图标按钮 */}
        <div className="w-10 h-10 rounded-full bg-[#49BEFF] text-white flex items-center justify-center shadow-[0_8px_18px_rgba(73,190,255,0.35)] shrink-0">
          <Code2 className="w-5 h-5" />
        </div>
      </div>

      {/* 底部贴边平滑面积曲线 */}
      <div className="w-full h-[70px] mt-1">
        <svg viewBox="0 0 360 70" preserveAspectRatio="none" className="w-full h-full block">
          <defs>
            <linearGradient id="sparklineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#49BEFF" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#49BEFF" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path
            d="M 0 60 C 48 58, 72 50, 118 48 C 165 45, 195 36, 238 30 C 280 24, 315 10, 360 6 L 360 70 L 0 70 Z"
            fill="url(#sparklineFill)"
          />
          <path
            d="M 0 60 C 48 58, 72 50, 118 48 C 165 45, 195 36, 238 30 C 280 24, 315 10, 360 6"
            fill="none"
            stroke="#49BEFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* 关键演进节点圆点 */}
          <circle cx="118" cy="48" r="3" fill="#FFFFFF" stroke="#49BEFF" strokeWidth="2" />
          <circle cx="238" cy="30" r="3.5" fill="#FFFFFF" stroke="#5D87FF" strokeWidth="2" />
          <circle cx="354" cy="7" r="4" fill="#5D87FF" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      </div>
    </div>
  )
}

const TIMELINE_DOT_COLORS = {
  primary: 'border-[#5D87FF]',
  secondary: 'border-[#49BEFF]',
  success: 'border-[#13DEB9]',
  warning: 'border-[#FFAE1F]',
  error: 'border-[#FA896B]',
  purple: 'border-[#7C5CFC]',
}

/**
 * 精准复刻 Modernize "Recent Transactions" 彩色空心环竖线时间轴
 */
export function EvolutionTimelineCard() {
  return (
    <div className="modernize-card p-6 h-full">
      <div className="mb-5">
        <h3 className="text-[18px] font-semibold text-[#2A3547]">pstack 演进轨迹</h3>
        <p className="text-[13px] text-[#5A6A85] mt-0.5">从个人实验到形式化验证工程体系</p>
      </div>

      <div className="space-y-0">
        {EVOLUTION_TIMELINE.map((ev, idx) => {
          const isLast = idx === EVOLUTION_TIMELINE.length - 1
          return (
            <div key={ev.date} className="flex gap-3.5">
              {/* 时间列 */}
              <div className="w-[54px] shrink-0 text-[12px] font-mono font-medium text-[#5A6A85] pt-0.5 text-right tabular-nums">
                {ev.date}
              </div>

              {/* 彩色空心环 + 细竖线 */}
              <div className="flex flex-col items-center">
                <span
                  className={`w-3 h-3 rounded-full border-2 bg-white shrink-0 mt-1 ${TIMELINE_DOT_COLORS[ev.color]}`}
                />
                {!isLast && <span className="w-[1.5px] flex-1 bg-[#EAEFF4] my-1 min-h-[34px]" />}
              </div>

              {/* 描述内容 */}
              <div className={`pb-5 ${isLast ? 'pb-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13.5px] font-semibold text-[#2A3547] leading-snug">
                    {ev.title}
                  </span>
                  {ev.tag && (
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-[#ECF2FF] text-[#5D87FF]">
                      {ev.tag}
                    </span>
                  )}
                </div>
                <p className="text-[12.5px] text-[#5A6A85] mt-1 leading-relaxed">{ev.detail}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
