import { DEEP_INSIGHTS, VERSION_DIFF_ROWS } from '../../data/pstackData'
import { EvolutionTimelineCard } from '../charts/ModernizeCharts'
import { FileCode2, FolderTree, Sparkles } from 'lucide-react'

/**
 * 核心哲学与架构演进视图：深入揭示 pstack 背后的第一性原理与关键阶段跃迁
 */
export function PhilosophyView() {
  return (
    <div className="space-y-6 animate-fade-up">
      {/* 六大核心哲学洞察网格 */}
      <div className="modernize-card p-6">
        <div className="mb-5">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#3354f4] bg-[#e9efff] px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            超越表层的底层工程逻辑
          </span>
          <h2 className="text-[22px] font-bold text-[#151633] mt-2">
            为什么 pstack 能治好 AI 写 Slop 垃圾代码的通病？
          </h2>
          <p className="text-[13.5px] text-[#4c506b] mt-1">
            大多数人把 AI 技能库当成“提示词合集”，而 Lauren Tan 把 pstack 做成了<strong>软件工程控制论系统</strong>——以下 6 条是整座大厦的承重柱：
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {DEEP_INSIGHTS.map((item) => (
            <div
              key={item.number}
              className="rounded-xl border border-[#e4e7f6] bg-white p-5 flex flex-col justify-between hover:border-[#3354f4]/40 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className="text-[12px] font-extrabold font-mono px-2.5 py-1 rounded-lg"
                    style={{ backgroundColor: item.bg, color: item.accent }}
                  >
                    INSIGHT {item.number}
                  </span>
                  <span className="text-[11px] font-mono text-[#686d8a]">{item.tag}</span>
                </div>
                <h3 className="text-[15.5px] font-bold text-[#151633] leading-snug">{item.title}</h3>
                <p className="text-[13px] text-[#475569] mt-2 leading-relaxed">{item.summary}</p>
              </div>
              <div
                className="mt-4 pt-3 border-t border-[#e4e7f6] text-[12.5px] font-semibold"
                style={{ color: item.accent }}
              >
                一句话记住：{item.takeaway}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 早期阶段 vs 最新主干架构对比表 */}
      <div className="modernize-card p-6">
        <div className="mb-4">
          <h3 className="text-[19px] font-bold text-[#151633]">
            架构演进对照：早期双模型阶段 → 最新主干体系
          </h3>
          <p className="text-[13px] text-[#4c506b] mt-1">
            追踪 cursor/plugins/pstack 从早期双模型脚本方案成长为“形式化验证 + 盲测消融剪枝”完整工程体系的关键跃迁。
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e4e7f6] text-[12px] font-semibold text-[#4c506b]">
                <th className="py-3 pr-4">演进维度</th>
                <th className="py-3 px-4">早期阶段</th>
                <th className="py-3 px-4">最新主干</th>
                <th className="py-3 pl-4">深层工程意义</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4e7f6] text-[13px]">
              {VERSION_DIFF_ROWS.map((row) => (
                <tr key={row.dimension} className="hover:bg-[#f5f6fe] align-top">
                  <td className="py-3.5 pr-4 font-bold text-[#151633] whitespace-nowrap">
                    {row.dimension}
                  </td>
                  <td className="py-3.5 px-4 text-[#4c506b]">{row.early}</td>
                  <td className="py-3.5 px-4 font-semibold text-[#3354f4]">{row.latest}</td>
                  <td className="py-3.5 pl-4 text-[#475569] leading-relaxed">{row.insight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 文件结构解剖 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="modernize-card p-6">
          <div className="flex items-center gap-2 text-[#3354f4] font-bold text-[14px] mb-3">
            <FileCode2 className="w-4 h-4" />
            解剖典型叶节点 SKILL.md 写法
          </div>
          <pre className="rounded-xl bg-[#151633] text-[#E2E8F0] p-4 text-[12px] font-mono leading-relaxed overflow-x-auto">
{`---
name: principle-encode-lessons-in-structure
description: >-
  Apply when you catch yourself writing the same
  instruction a second time, or notice a recurring
  correction. Encode the rule as a lint, metadata
  flag, runtime check, or script instead of more text.
disable-model-invocation: true    # ① 关键开关：零污染静默
---

# Encode Lessons in Structure

② 正文极度克制（仅 83 词）：
   绝不写长篇说教，只写触发条件、判断标准与结构化替代手段。`}
          </pre>
          <div className="mt-3 space-y-1.5 text-[12.5px] text-[#4c506b]">
            <p>
              <strong className="text-[#151633]">① 显式调用闸门：</strong>
              59/60 个技能均标 <code className="text-[#3354f4]">disable-model-invocation: true</code>，由主控按需拉取。
            </p>
            <p>
              <strong className="text-[#151633]">② 渐进式披露：</strong>
              主文件放编排规则，大段参考移至 <code className="text-[#3354f4]">references/</code>，刚性门禁下沉为 <code className="text-[#3354f4]">scripts/</code>。
            </p>
          </div>
        </div>

        <div className="modernize-card p-6">
          <div className="flex items-center gap-2 text-[#02B3A9] font-bold text-[14px] mb-3">
            <FolderTree className="w-4 h-4" />
            pstack 源码目录解剖
          </div>
          <pre className="rounded-xl bg-[#FAFBFD] border border-[#e4e7f6] text-[#151633] p-4 text-[12px] font-mono leading-relaxed overflow-x-auto">
{`pstack/
├── plugin.json                      # 插件元信息与入口声明
├── docs/guide/                      # 10 篇端到端实战指南
└── skills/                          # 共 60 个技能目录
    ├── setup-pstack/SKILL.md        # 唯一 dmi=false 的配置向导
    ├── poteto-mode/
    │   ├── SKILL.md                 # 单一路由中枢 (1,719 词)
    │   ├── worker.md                # ★ 子代理强制首行注入协议
    │   ├── playbooks/ (22 files)    # 22 套标准作业流程（含预注册消融 eval）
    │   └── scripts/watch-pr/        # 4,008 行确定性 PR 看护引擎
    ├── statechart/
    │   ├── SKILL.md                 # TLA+ / Lean 4 形式化验证
    │   └── scripts/ (18,185 行 TS)  # TLC/Lean 编译与 Mermaid 渲染
    ├── no-prose/SKILL.md            # ★ 废话文档瘦身 + 三组盲测消融剪枝
    ├── principle-* (24 dirs)        # 24 条原子工程原则叶节点
    └── ... (31 个场景专精技能)`}
          </pre>
        </div>
      </div>
      {/* 演进时间线（从首页移至哲学与演进专题页，保持首页轻盈降噪） */}
      <EvolutionTimelineCard />
    </div>
  )
}
