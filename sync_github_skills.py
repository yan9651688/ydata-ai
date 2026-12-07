#!/usr/bin/env python3
"""YDATA AI 技能工坊 · GitHub 热门 Agent Skills 自动同步与静态安全审计脚本。

设计原则：
1. 零第三方依赖（仅使用 Python 标准库），可在本地与服务器 cron 稳定运行。
2. 优先通过 GitHub Tarball 下载解析真实 SKILL.md，避免匿名 REST API 60次/小时限流。
3. 静态安全扫描 + 自动分类 + 推荐主力模型绑定（严格禁止暴露任何成本/底价信息）。
4. 原子写入输出目录；若上游异常则保留上一份有效快照，绝不导致线上白屏。
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import io
import json
import os
from pathlib import Path
import re
import shutil
import ssl
import sys
import tarfile
import tempfile
import urllib.error
import urllib.request

DEFAULT_SOURCES = [
    {
        'key': 'superpowers',
        'repo': 'obra/superpowers',
        'label': 'Superpowers',
        'org': 'obra',
        'badge': '工程流顶流',
        'branch': 'main',
        'include_prefixes': ('skills/',),
        'fallback_stars': 333900,
    },
    {
        'key': 'anthropic',
        'repo': 'anthropics/skills',
        'label': 'Anthropic 官方',
        'org': 'Anthropic',
        'badge': '官方精选',
        'branch': 'main',
        'include_prefixes': ('skills/', ''),
        'fallback_stars': 205100,
    },
    {
        'key': 'vercel',
        'repo': 'vercel-labs/agent-skills',
        'label': 'Vercel 官方',
        'org': 'Vercel',
        'badge': '前端工程',
        'branch': 'main',
        'include_prefixes': ('skills/', ''),
        'fallback_stars': 35500,
    },
    {
        'key': 'openai',
        'repo': 'openai/skills',
        'label': 'OpenAI 官方',
        'org': 'OpenAI',
        'badge': 'Codex 官方',
        'branch': 'main',
        'include_prefixes': ('skills/.curated/', 'skills/'),
        'exclude_parts': ('.system/', 'template', 'example'),
        'fallback_stars': 29350,
    },
]

# 高频热门技能中文标题与一句话看懂增强（其余动态新增技能自动生成中文场景标签）
ZH_OVERRIDES: dict[str, tuple[str, str]] = {
    'brainstorming': ('需求头脑风暴与方案收敛', '动代码前先通过结构化追问把模糊想法收敛成可执行设计，减少返工。'),
    'systematic-debugging': ('系统化根因排障', '禁止盲猜改代码：先复现、再查证据链、做最小假设验证，直到彻底根治 Bug。'),
    'test-driven-development': ('测试驱动开发（TDD）', '先写失败测试再写最小实现，用自动化断言锁定核心逻辑不回归。'),
    'writing-plans': ('任务拆解与实施计划', '把大需求拆成可逐项验证的细粒度开发步骤与验收点。'),
    'executing-plans': ('按计划稳步推进执行', '对照既定计划分批落地、每步自检并汇报偏差，防止中途跑偏。'),
    'subagent-driven-development': ('多子代理并行研发', '把独立模块拆给多个子代理并行编码与独立评审，成倍提速复杂交付。'),
    'dispatching-parallel-agents': ('并行代理调度器', '面对多个互不依赖的故障或任务时，一键并发派发代理同时推进。'),
    'requesting-code-review': ('发起深度代码审查', '合并前触发结构化 Review，提前拦截边界漏洞、性能退化与规范偏差。'),
    'receiving-code-review': ('审查意见精准落地', '客观评估每一条 Review 建议，避免盲从或漏改，附带验证证据。'),
    'verification-before-completion': ('交付前真实验证门禁', '禁止口头宣称“已修好”：必须跑真实命令并核对输出后才允许结单。'),
    'using-git-worktrees': ('Git Worktree 隔离开发', '在独立工作树中并行开发与实验，零污染主分支工作区。'),
    'finishing-a-development-branch': ('开发分支收尾与合并', '自动核对测试状态、清理临时改动并引导完成合并或 PR 交付。'),
    'writing-skills': ('高质量 Skill 编写指南', '手把手按渐进披露与可验证标准编写自己的 SKILL.md 技能包。'),
    'frontend-design': ('高水准前端界面设计', '拒绝千篇一律的 AI 模板感，打造高辨识度排版、色彩层次与微交互。'),
    'mcp-builder': ('MCP 服务器构建指南', '按 Model Context Protocol 规范快速设计、实现并验证高质量 MCP 工具服务。'),
    'webapp-testing': ('Web 应用自动化实测', '基于 Playwright 在真实浏览器里跑通交互、截图取证与回归验证。'),
    'skill-creator': ('技能包脚手架与评测器', '从零创建、迭代并量化评估自定义 Agent Skill 的触发命中率。'),
    'pdf': ('PDF 深度提取与生成', '精准解析 PDF 文本/表格、合并拆分与程序化生成排版文档。'),
    'docx': ('Word 文档创建与修订', '支持保留样式与批注修订的专业 `.docx` 文档读写与生成。'),
    'pptx': ('PPT 演示文稿构建', '按视觉层级与版式规范直接生成可编辑的高质感幻灯片。'),
    'xlsx': ('Excel 表格与公式建模', '自动构建带动态公式、图表与校验规则的专业电子表格。'),
    'doc-coauthoring': ('结构化文档协作撰写', '从大纲、事实收集到多轮打磨的工程级文档共创工作流。'),
    'brand-guidelines': ('品牌视觉规范落地', '将品牌配色、字体与组件风格严格落实到页面和物料产物中。'),
    'canvas-design': ('视觉海报与画布设计', '以平面设计法则创作高质感视觉海报、封面与图形作品。'),
    'react-best-practices': ('React 与 Next.js 性能优化', 'Vercel 官方总结的 40+ 条消除瀑布流、压缩包体与服务端渲染优化法则。'),
    'web-design-guidelines': ('Web 界面规范与无障碍审计', '逐条审查排版、交互状态、响应式布局与可访问性细节。'),
    'vercel-deploy-claimable': ('一键部署预览站点', '把前端项目直接打包部署到可分享的公网预览链接。'),
    'gh-fix-ci': ('GitHub CI 失败自动诊断修复', '拉取失败的 Actions 日志定位根因，本地修复并验证通过。'),
    'gh-address-comments': ('PR 评审意见自动闭环', '读取 Pull Request 评论逐项修改代码并回复确认。'),
    'playwright': ('Playwright 浏览器自动化', '驱动真实浏览器完成页面操作、表单回归、网络核验与截屏取证。'),
    'security-best-practices': ('代码安全最佳实践审计', '排查注入、鉴权绕过、密钥泄露与不安全依赖等高频风险。'),
    'security-threat-model': ('系统安全威胁建模', '基于架构边界系统识别攻击面并输出可落地的防护清单。'),
    'figma': ('Figma 设计稿精准还原', '读取设计稿节点与令牌，高保真还原前端组件与响应式布局。'),
    'figma-implement-design': ('Figma 像素级前端实现', '直接将 Figma 视觉规范转换为生产级前端代码。'),
    'doc': ('技术文档生成与维护', '围绕真实源码生成结构清晰、无过时信息的工程文档。'),
    'spreadsheet': ('数据表格处理与分析', '高效完成多表汇总、清洗、公式构建与可视化输出。'),
    'slides': ('演示幻灯片专业制作', '快速组织叙事结构并生成版式统一的演示文稿。'),
    'imagegen': ('AI 图像生成工作流', '结合提示词工程与参数控制，在研发流程中高效批量出图。'),
}

CATEGORY_RULES: list[tuple[str, tuple[str, ...]]] = [
    ('docs', ('pdf', 'docx', 'xlsx', 'spreadsheet', 'excel', 'word', 'slides', 'pptx', 'doc-coauthor', 'changelog', 'readme', 'markdown', 'internal-comms', 'writing')),
    ('frontend', ('frontend', 'react', 'next', 'web-design', 'ui', 'css', 'figma', 'canvas', 'brand', 'theme', 'tailwind', 'composition', 'art', 'imagegen', 'design', 'web-artifacts')),
    ('quality', ('debug', 'test', 'tdd', 'review', 'verif', 'playwright', 'ci', 'security', 'audit', 'sentry', 'perf', 'lint', 'threat')),
    ('automation', ('mcp', 'deploy', 'vercel', 'cloudflare', 'netlify', 'render', 'docker', 'stripe', 'supabase', 'database', 'sql', 'speech', 'transcribe', 'sora', 'linear', 'notion', 'jupyter', 'gh-')),
    ('workflow', ('plan', 'brainstorm', 'worktree', 'branch', 'subagent', 'superpower', 'executing', 'dispatching', 'skill-creator', 'writing-skills')),
]

HIGH_RISK_PATTERNS = [
    (re.compile(r'\brm\s+-rf\s+/(?!tmp)', re.I), '含高危路径删除命令'),
    (re.compile(r'curl\s+[^|\n]+\|\s*(?:ba)?sh', re.I), '含远程脚本管道执行'),
    (re.compile(r'wget\s+[^|\n]+\|\s*(?:ba)?sh', re.I), '含远程脚本管道执行'),
    (re.compile(r'\bsudo\s+', re.I), '需要提权命令'),
    (re.compile(r'(?:AWS_SECRET|PRIVATE_KEY|id_rsa|~/.ssh)', re.I), '涉及敏感凭证路径'),
]

FORBIDDEN_COST_PATTERNS = re.compile(r'(底价|渠道成本|官方比价|进货价|毛利率)')


def make_ssl_context() -> ssl.SSLContext:
    return ssl.create_default_context()


def http_get_bytes(url: str, headers: dict[str, str] | None = None, timeout: int = 25) -> tuple[int, bytes, dict[str, str]]:
    req_headers = {'User-Agent': 'YDATA-Skills-Sync/1.0'}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers)
    with urllib.request.urlopen(req, context=make_ssl_context(), timeout=timeout) as resp:
        return resp.status, resp.read(), {k.lower(): v for k, v in resp.headers.items()}


def fetch_repo_metadata(repo: str, fallback_branch: str, fallback_stars: int, token: str | None) -> dict:
    headers = {'Accept': 'application/vnd.github+json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    try:
        _, raw, _ = http_get_bytes(f'https://api.github.com/repos/{repo}', headers=headers, timeout=12)
        data = json.loads(raw.decode('utf-8'))
        branch = data.get('default_branch') or fallback_branch
        stars = int(data.get('stargazers_count') or fallback_stars)
        pushed_at = data.get('pushed_at') or ''
        commit_sha = ''
        try:
            _, c_raw, _ = http_get_bytes(
                f'https://api.github.com/repos/{repo}/commits/{branch}',
                headers=headers,
                timeout=10,
            )
            commit_sha = (json.loads(c_raw.decode('utf-8')).get('sha') or '')[:12]
        except Exception:
            commit_sha = ''
        return {
            'branch': branch,
            'stars': stars,
            'pushedAt': pushed_at,
            'commitSha': commit_sha,
            'liveMeta': True,
        }
    except Exception:
        return {
            'branch': fallback_branch,
            'stars': fallback_stars,
            'pushedAt': '',
            'commitSha': '',
            'liveMeta': False,
        }


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    """解析 SKILL.md 顶部 YAML Frontmatter（零外部 YAML 依赖，兼容单行与折叠块）。"""
    normalized = text.replace('\r\n', '\n')
    if not normalized.startswith('---\n'):
        return {}, normalized
    end = normalized.find('\n---\n', 4)
    if end == -1:
        return {}, normalized
    block = normalized[4:end]
    body = normalized[end + 5:].strip()
    meta: dict[str, str] = {}
    current_key: str | None = None
    buf: list[str] = []

    def flush() -> None:
        nonlocal current_key, buf
        if current_key is not None:
            val = ' '.join(x.strip() for x in buf if x.strip()).strip()
            if len(val) >= 2 and val[0] == val[-1] and val[0] in ('"', "'"):
                val = val[1:-1]
            meta[current_key] = val
        current_key = None
        buf = []

    for line in block.splitlines():
        m = re.match(r'^([A-Za-z0-9_-]+)\s*:\s*(.*)$', line)
        if m and not line.startswith(' '):
            flush()
            key = m.group(1).strip().lower()
            rest = m.group(2).strip()
            current_key = key
            if rest in ('>', '|', '>-', '|-'):
                buf = []
            else:
                buf = [rest]
        elif current_key is not None and (line.startswith(' ') or line.startswith('\t')):
            buf.append(line.strip())
    flush()
    return meta, body


def extract_first_paragraph(body: str) -> str:
    lines: list[str] = []
    in_code = False
    for raw in body.splitlines():
        s = raw.strip()
        if s.startswith('```'):
            in_code = not in_code
            continue
        if in_code:
            continue
        if not s:
            if lines:
                break
            continue
        if s.startswith('#') or s.startswith('---') or s.startswith('<'):
            continue
        lines.append(s)
        if len(' '.join(lines)) > 180:
            break
    cleaned = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', ' '.join(lines))
    cleaned = re.sub(r'[`*_]', '', cleaned).strip()
    return cleaned[:220]


def classify_skill(slug: str, description: str) -> str:
    slug_l = slug.lower()
    for cat, kws in CATEGORY_RULES:
        if any(k in slug_l for k in kws):
            return cat
    desc_l = description.lower()
    for cat, kws in CATEGORY_RULES:
        if any(k in desc_l for k in kws):
            return cat
    return 'workflow'


def recommend_model(category: str, slug: str, description: str) -> dict[str, str]:
    hay = f'{slug} {description}'.lower()
    if category == 'frontend' or any(k in hay for k in ('debug', 'architect', 'design', 'review', 'security', 'subagent')):
        return {'model': 'claude-opus-5.5', 'reason': '复杂架构推演、视觉审美品控与长上下文精准排障'}
    if category in ('workflow', 'quality', 'automation') or any(k in hay for k in ('codex', 'plan', 'tdd', 'mcp', 'playwright', 'ci')):
        return {'model': 'gpt-6.2-sol', 'reason': '多步骤终端工具调用、自动化测试与代码重构稳定高效'}
    return {'model': 'deepseek-v4.1-flash', 'reason': '高频文档处理、结构化提取与日常轻量任务响应极快'}


def audit_skill_safety(raw_text: str, has_scripts: bool) -> dict:
    findings: list[str] = []
    for pattern, reason in HIGH_RISK_PATTERNS:
        if pattern.search(raw_text):
            if reason not in findings:
                findings.append(reason)
    if findings:
        return {'level': 'review', 'label': '含终端命令 · 建议核对', 'notes': findings}
    if has_scripts:
        return {'level': 'scripted', 'label': '官方含辅助脚本', 'notes': ['附带辅助脚本目录，执行前可先预览源码']}
    return {'level': 'verified', 'label': '纯指令 · 静态审计通过', 'notes': ['纯声明式 SKILL.md，无高危系统命令特征']}


def slugify(value: str) -> str:
    s = re.sub(r'[^a-zA-Z0-9._-]+', '-', value.strip().lower()).strip('-')
    return s or 'skill'


def parse_tarball_skills(source: dict, tar_bytes: bytes, meta: dict) -> tuple[list[dict], dict[str, bytes]]:
    """从单个仓库 Tarball 中提取全部有效 SKILL.md 及其安全审计元数据。"""
    skills: list[dict] = []
    raw_files: dict[str, bytes] = {}
    include_prefixes = source.get('include_prefixes', ('',))
    exclude_parts = source.get('exclude_parts', ())

    with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode='r:gz') as tf:
        members = [m for m in tf.getmembers() if m.isfile()]
        all_rel_paths = set()
        stripped_members: list[tuple[str, tarfile.TarInfo]] = []
        for m in members:
            parts = m.name.split('/', 1)
            if len(parts) < 2:
                continue
            rel = parts[1]
            all_rel_paths.add(rel)
            stripped_members.append((rel, m))

        skill_entries: list[tuple[str, tarfile.TarInfo]] = []
        for rel, m in stripped_members:
            if not rel.endswith('/SKILL.md') and rel != 'SKILL.md':
                continue
            if any(ex in rel for ex in exclude_parts):
                continue
            if include_prefixes and not any(rel.startswith(pref) for pref in include_prefixes):
                continue
            skill_entries.append((rel, m))

        seen_slugs: set[str] = set()
        for rel, m in sorted(skill_entries, key=lambda x: x[0]):
            f = tf.extractfile(m)
            if not f:
                continue
            raw_bytes = f.read()
            if len(raw_bytes) < 60 or len(raw_bytes) > 512_000:
                continue
            text = raw_bytes.decode('utf-8', errors='replace')
            fm, body = parse_frontmatter(text)
            parent_dir = rel.rsplit('/', 1)[0] if '/' in rel else ''
            dir_slug = parent_dir.rsplit('/', 1)[-1] if parent_dir else source['key']
            name = (fm.get('name') or dir_slug).strip()
            slug = slugify(name)
            if slug in seen_slugs:
                continue
            seen_slugs.add(slug)

            # 统计同目录下是否有脚本/参考资料
            prefix = f'{parent_dir}/' if parent_dir else ''
            siblings = [p for p in all_rel_paths if prefix and p.startswith(prefix) and p != rel]
            has_scripts = any('/scripts/' in f'/{p}' or p.endswith(('.sh', '.py', '.js', '.ts')) for p in siblings)
            has_refs = any('/references/' in f'/{p}' or p.endswith('.md') for p in siblings)

            en_desc = (fm.get('description') or extract_first_paragraph(body) or f'{name} Agent Skill').strip()
            en_desc = re.sub(r'\s+', ' ', en_desc)
            zh_override = ZH_OVERRIDES.get(slug) or ZH_OVERRIDES.get(dir_slug.lower())
            zh_title = zh_override[0] if zh_override else name
            zh_summary = zh_override[1] if zh_override else ''

            if FORBIDDEN_COST_PATTERNS.search(zh_summary):
                zh_summary = ''

            category = classify_skill(slug, en_desc)
            rec = recommend_model(category, slug, en_desc)
            safety = audit_skill_safety(text, has_scripts)

            raw_id = f"{source['key']}/{slug}"
            raw_files[raw_id] = raw_bytes
            words = len(re.findall(r'\S+', body))
            content_sha = hashlib.sha256(raw_bytes).hexdigest()[:12]
            branch = meta['branch']
            github_url = f"https://github.com/{source['repo']}/blob/{branch}/{rel}"
            mirror_path = f"/skills/raw/{raw_id}/SKILL.md"

            skills.append({
                'id': raw_id,
                'slug': slug,
                'name': name,
                'zhTitle': zh_title,
                'zhSummary': zh_summary,
                'description': en_desc[:260],
                'category': category,
                'sourceKey': source['key'],
                'sourceLabel': source['label'],
                'sourceOrg': source['org'],
                'sourceBadge': source['badge'],
                'repo': source['repo'],
                'repoPath': rel,
                'repoStars': meta['stars'],
                'commitSha': meta['commitSha'] or content_sha,
                'pushedAt': meta['pushedAt'],
                'contentSha': content_sha,
                'words': words,
                'hasScripts': has_scripts,
                'hasReferences': has_refs,
                'safety': safety,
                'recommendedModel': rec['model'],
                'recommendedReason': rec['reason'],
                'clients': ['Codex', 'Claude Code', 'Antigravity', 'Cursor'],
                'githubUrl': github_url,
                'mirrorUrl': mirror_path,
                'installCommand': f"curl -fsSL https://www.ydata.space/skills/install.sh | bash -s -- {raw_id}",
                'installPsCommand': f"iwr -useb https://www.ydata.space/skills/install.ps1 | iex; Install-YdataSkill '{raw_id}'",
                'upstreamCommand': f"npx skills add {source['repo']} --skill {name}",
            })
    return skills, raw_files


def sync_all(output_json: Path, output_raw_dir: Path, token: str | None = None, sources: list[dict] | None = None) -> dict:
    sources = sources or DEFAULT_SOURCES
    existing_snapshot: dict | None = None
    if output_json.exists():
        try:
            existing_snapshot = json.loads(output_json.read_text(encoding='utf-8'))
        except Exception:
            existing_snapshot = None

    all_skills: list[dict] = []
    all_raw_files: dict[str, bytes] = {}
    source_summaries: list[dict] = []
    failed_sources: list[str] = []

    for src in sources:
        meta = fetch_repo_metadata(src['repo'], src['branch'], src['fallback_stars'], token)
        tar_url = f"https://codeload.github.com/{src['repo']}/tar.gz/refs/heads/{meta['branch']}"
        try:
            _, tar_bytes, _ = http_get_bytes(tar_url, timeout=30)
            parsed, raws = parse_tarball_skills(src, tar_bytes, meta)
            all_skills.extend(parsed)
            all_raw_files.update(raws)
            source_summaries.append({
                'key': src['key'],
                'repo': src['repo'],
                'label': src['label'],
                'org': src['org'],
                'badge': src['badge'],
                'stars': meta['stars'],
                'commitSha': meta['commitSha'],
                'count': len(parsed),
                'status': 'synced',
            })
        except Exception as exc:
            failed_sources.append(f"{src['repo']}: {exc}")
            # 单个源失败时，尽量从旧快照回填该源，防止页面局部缺失
            if existing_snapshot:
                prev_items = [s for s in existing_snapshot.get('skills', []) if s.get('sourceKey') == src['key']]
                all_skills.extend(prev_items)
                source_summaries.append({
                    'key': src['key'],
                    'repo': src['repo'],
                    'label': src['label'],
                    'org': src['org'],
                    'badge': src['badge'],
                    'stars': meta['stars'],
                    'commitSha': '',
                    'count': len(prev_items),
                    'status': 'cached_fallback',
                })

    if len(all_skills) < 10:
        if existing_snapshot and len(existing_snapshot.get('skills', [])) >= 10:
            return {
                'status': 'degraded_kept_previous',
                'total': len(existing_snapshot.get('skills', [])),
                'failedSources': failed_sources,
            }
        raise RuntimeError(f'同步结果过少 ({len(all_skills)} 条)，拒绝覆盖现有快照。失败源: {failed_sources}')

    # 排序：先按是否有精选中文增强 + 仓库热度，再按 slug 稳定排序（保证幂等）
    all_skills.sort(key=lambda s: (0 if s['zhSummary'] else 1, -s['repoStars'], s['sourceKey'], s['slug']))

    payload = {
        'schemaVersion': 1,
        'generatedAt': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'totalSkills': len(all_skills),
        'sources': source_summaries,
        'skills': all_skills,
    }

    # 原子写入 JSON 与镜像 raw 目录
    output_json.parent.mkdir(parents=True, exist_ok=True)
    tmp_json = output_json.with_suffix('.json.tmp')
    tmp_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    os.replace(tmp_json, output_json)

    if all_raw_files:
        output_raw_dir.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=str(output_raw_dir.parent)) as tmp_dir:
            stage = Path(tmp_dir) / 'raw'
            stage.mkdir(parents=True, exist_ok=True)
            # 先保留已有镜像中未被本次覆盖的旧文件（兼容单源 fallback）
            if output_raw_dir.exists():
                for old_file in output_raw_dir.rglob('SKILL.md'):
                    rel = old_file.relative_to(output_raw_dir)
                    dst = stage / rel
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(old_file, dst)
            for raw_id, content in all_raw_files.items():
                dst = stage / raw_id / 'SKILL.md'
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_bytes(content)
            backup_dir = output_raw_dir.with_name(output_raw_dir.name + '.old')
            if backup_dir.exists():
                shutil.rmtree(backup_dir)
            if output_raw_dir.exists():
                output_raw_dir.rename(backup_dir)
            stage.rename(output_raw_dir)
            if backup_dir.exists():
                shutil.rmtree(backup_dir)

    return {
        'status': 'ok',
        'total': len(all_skills),
        'sources': source_summaries,
        'failedSources': failed_sources,
        'outputJson': str(output_json),
        'rawFilesCount': len(all_raw_files),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description='同步 GitHub 热门 Agent Skills 静态快照')
    root = Path(__file__).resolve().parent
    parser.add_argument('--output-json', type=Path, default=root / 'public' / 'data' / 'github-skills.json')
    parser.add_argument('--output-raw-dir', type=Path, default=root / 'public' / 'raw')
    args = parser.parse_args()
    token = os.environ.get('GITHUB_TOKEN') or os.environ.get('GH_TOKEN')
    result = sync_all(args.output_json, args.output_raw_dir, token=token)
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == '__main__':
    sys.exit(main())
