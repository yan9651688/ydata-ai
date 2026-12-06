import { FiveLayerArchitecture } from '../diagrams/FiveLayerArchitecture'
import { ContextEconomicsDiagram } from '../diagrams/ContextEconomicsDiagram'
import { LifecyclePipeline } from '../diagrams/LifecyclePipeline'
import { PlainEnglishIntro } from '../layout/PlainEnglishIntro'

interface ArchitectureViewProps {
  onGoQuickstart?: () => void
}

/**
 * 架构图谱专题页：汇聚五层认知调度架构、上下文经济学对比与端到端门禁流水线
 */
export function ArchitectureView({ onGoQuickstart }: ArchitectureViewProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      <PlainEnglishIntro
        headline="一句话看懂：59/60 技能默认收在工具箱里，叫 /poteto-mode 才按需拿取。"
        onGoQuickstart={onGoQuickstart}
      />
      <FiveLayerArchitecture />
      <ContextEconomicsDiagram />
      <LifecyclePipeline />
    </div>
  )
}
