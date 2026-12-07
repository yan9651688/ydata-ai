# YDATA AI · 技能工坊（SKILL STUDIO）

YDATA AI 面向 AI 编程与 Agent 工程的独立前端工作台，线上挂载于 `https://www.ydata.space/skills/`。

## 核心模块

1. **GitHub 热门技能库（`#/github-skills`）**
   - 通过 `sync_github_skills.py`（纯 Python 标准库）定时离线同步头部官方与高星源的真实 `SKILL.md`（`obra/superpowers`、`anthropics/skills`、`vercel-labs/agent-skills`、`openai/skills`）。
   - 提供静态安全审计标记、国内镜像原文预览与免代理一键安装脚本（`public/install.sh` / `public/install.ps1`），开箱写入 Codex、Claude Code 与 Antigravity 技能目录。
2. **模型试驾台（`#/compare`）**
   - 严格要求用户登录 YDATA AI 同域账号后，通过本人令牌直连 `/v1/chat/completions` 发起 2–3 路 SSE 流式并发对比（密钥仅驻留浏览器内存，不写入持久化存储）。
   - 支持直接从 GitHub 热门技能库一键载入对应 `SKILL.md` 作为 System Prompt 同屏实测模型效果与响应速度。
3. **pstack 工程施工手册（`#/pstack/overview`）**
   - 60 个核心工程技能、22 套场景 Playbook、24 条开发纪律与 5 分钟真机实操指南。

## 本地开发与同步

```bash
# 同步最新 GitHub 热门技能静态快照与镜像原文
python3 sync_github_skills.py

# 启动本地开发预览
npm ci
npm run dev

# 生产构建
npm run build
```
