import type { PlatformScope, PrimaryNavId, SectionId, TrackId } from '../types'
import type { MechanismTab } from '../components/views/MechanismHubView'
import type { ReferenceTab } from '../components/views/ReferenceHubView'
import type { ToolkitTab } from '../components/views/ToolkitHubView'

export interface ResolvedPlatformRoute {
  scope: PlatformScope
  trackId?: TrackId
  nav: PrimaryNavId
  mechanismTab?: MechanismTab
  referenceTab?: ReferenceTab
  toolkitTab?: ToolkitTab
  canonicalHash: string
}

/**
 * 解析 pstack 专题内的细分页面与旧锚点
 */
function resolvePstackSection(section: string): ResolvedPlatformRoute {
  const key = section.replace(/^\/+|\/+$/g, '') as SectionId
  switch (key) {
    case 'quickstart':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'quickstart',
        canonicalHash: '/pstack/quickstart',
      }
    case 'mechanism':
    case 'architecture':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'mechanism',
        mechanismTab: 'architecture',
        canonicalHash: '/pstack/architecture',
      }
    case 'multi-agent':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'mechanism',
        mechanismTab: 'multi-agent',
        canonicalHash: '/pstack/multi-agent',
      }
    case 'verification':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'mechanism',
        mechanismTab: 'verification',
        canonicalHash: '/pstack/verification',
      }
    case 'philosophy':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'mechanism',
        mechanismTab: 'philosophy',
        canonicalHash: '/pstack/philosophy',
      }
    case 'playbooks':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'playbooks',
        canonicalHash: '/pstack/playbooks',
      }
    case 'reference':
    case 'skills':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'reference',
        referenceTab: 'skills',
        canonicalHash: '/pstack/skills',
      }
    case 'principles':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'reference',
        referenceTab: 'principles',
        canonicalHash: '/pstack/principles',
      }
    case 'toolkit':
    case 'models':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'toolkit',
        toolkitTab: 'models',
        canonicalHash: '/pstack/models',
      }
    case 'practice':
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'toolkit',
        toolkitTab: 'practice',
        canonicalHash: '/pstack/practice',
      }
    case 'overview':
    default:
      return {
        scope: 'track',
        trackId: 'pstack',
        nav: 'overview',
        canonicalHash: '/pstack/overview',
      }
  }
}

const LEGACY_PSTACK_HASHES = new Set<string>([
  'overview',
  'quickstart',
  'mechanism',
  'architecture',
  'multi-agent',
  'verification',
  'philosophy',
  'playbooks',
  'reference',
  'skills',
  'principles',
  'toolkit',
  'models',
  'practice',
])

/**
 * 平台级双层 Hash 路由解析器：
 * - 空 Hash / #/ / #/hub → 综合学习站首页（专题广场）
 * - #/pstack/... → pstack 专题板块内页面
 * - 全部历史单专题旧 Hash（#overview / #quickstart / #skills / #multi-agent 等）→ 自动无损映射至 #/pstack/...
 */
export function resolvePlatformRoute(rawHash: string): ResolvedPlatformRoute {
  const cleaned = rawHash.replace(/^#/, '').trim()

  if (!cleaned || cleaned === '/' || cleaned === '/hub' || cleaned === 'hub') {
    return {
      scope: 'hub',
      nav: 'overview',
      canonicalHash: '/',
    }
  }

  // 高赞长文研读板块：#/reading
  if (cleaned === '/reading' || cleaned === 'reading' || cleaned.startsWith('/reading/')) {
    return {
      scope: 'track',
      trackId: 'reading',
      nav: 'overview',
      canonicalHash: '/reading',
    }
  }

  // 新版专题前缀路由：#/pstack 或 #/pstack/<section>
  if (cleaned === '/pstack' || cleaned === 'pstack' || cleaned.startsWith('/pstack/')) {
    const sub = cleaned.replace(/^\/?pstack\/?/, '')
    return resolvePstackSection(sub || 'overview')
  }

  // 历史旧书签无损兼容（#quickstart / #skills / #multi-agent 等）
  const bare = cleaned.replace(/^\/+/, '')
  if (LEGACY_PSTACK_HASHES.has(bare)) {
    return resolvePstackSection(bare)
  }

  // 兜底回总站首页
  return {
    scope: 'hub',
    nav: 'overview',
    canonicalHash: '/',
  }
}
