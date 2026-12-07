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
  skillId?: string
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
 * 技能工坊双层 Hash 路由解析器：
 * - 空 Hash / #/ / #/hub → 技能工坊总览
 * - #/github-skills 或 #/github-skills/<source>/<slug> → GitHub 热门技能库
 * - #/pstack/... 或历史单专题旧 Hash → pstack 施工手册
 * - 旧 #/reading 已下线，自动平滑回到 #/
 */
export function resolvePlatformRoute(rawHash: string): ResolvedPlatformRoute {
  const cleaned = rawHash.replace(/^#/, '').trim()

  if (
    !cleaned ||
    cleaned === '/' ||
    cleaned === '/hub' ||
    cleaned === 'hub' ||
    cleaned === '/reading' ||
    cleaned === 'reading' ||
    cleaned.startsWith('/reading/')
  ) {
    return {
      scope: 'hub',
      nav: 'overview',
      canonicalHash: '/',
    }
  }

  if (
    cleaned === '/compare' ||
    cleaned === 'compare' ||
    cleaned.startsWith('/compare/')
  ) {
    const rest = cleaned.replace(/^\/?compare\/?/, '').trim()
    return {
      scope: 'track',
      trackId: 'compare',
      nav: 'overview',
      skillId: rest || undefined,
      canonicalHash: rest ? `/compare/${rest}` : '/compare',
    }
  }

  if (
    cleaned === '/github-skills' ||
    cleaned === 'github-skills' ||
    cleaned.startsWith('/github-skills/')
  ) {
    const rest = cleaned.replace(/^\/?github-skills\/?/, '').trim()
    return {
      scope: 'track',
      trackId: 'github-skills',
      nav: 'overview',
      skillId: rest || undefined,
      canonicalHash: rest ? `/github-skills/${rest}` : '/github-skills',
    }
  }

  if (cleaned === '/pstack' || cleaned === 'pstack' || cleaned.startsWith('/pstack/')) {
    const sub = cleaned.replace(/^\/?pstack\/?/, '')
    return resolvePstackSection(sub || 'overview')
  }

  const normalizedLegacy = cleaned.replace(/^\/+|\/+$/g, '')
  if (LEGACY_PSTACK_HASHES.has(normalizedLegacy)) {
    return resolvePstackSection(normalizedLegacy)
  }

  return {
    scope: 'hub',
    nav: 'overview',
    canonicalHash: '/',
  }
}
