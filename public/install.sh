#!/usr/bin/env bash
# YDATA AI 技能工坊 · 国内直连一键技能安装器（支持 Codex / Claude Code / Antigravity / Cursor）
# 用法：curl -fsSL https://www.ydata.space/skills/install.sh | bash -s -- <source/slug> [--target all|codex|claude|agents]
set -euo pipefail

SKILL_ID="${1:-}"
TARGET="all"
shift || true

while [ $# -gt 0 ]; do
  case "$1" in
    --target)
      TARGET="${2:-all}"
      shift 2
      ;;
    *)
      shift
      ;;
  esac
done

if [ -z "$SKILL_ID" ] || [[ ! "$SKILL_ID" =~ ^[a-zA-Z0-9._-]+/[a-zA-Z0-9._-]+$ ]]; then
  echo "[YDATA 技能工坊] 请传入有效的技能标识，例如："
  echo "  curl -fsSL https://www.ydata.space/skills/install.sh | bash -s -- superpowers/systematic-debugging"
  exit 1
fi

SKILL_NAME="${SKILL_ID##*/}"
MIRROR_URL="https://www.ydata.space/skills/raw/${SKILL_ID}/SKILL.md"
TMP_FILE="$(mktemp)"
trap 'rm -f "$TMP_FILE"' EXIT

echo "正在从 YDATA AI 国内镜像拉取技能：${SKILL_ID} ..."
if ! curl -fsSL --connect-timeout 10 --max-time 25 "$MIRROR_URL" -o "$TMP_FILE"; then
  echo "[错误] 无法拉取 ${MIRROR_URL}，请检查网络连接或确认技能标识是否正确。"
  exit 1
fi

if [ ! -s "$TMP_FILE" ]; then
  echo "[错误] 拉取到的 SKILL.md 内容为空，已取消写入。"
  exit 1
fi

install_to() {
  local dir="$1"
  mkdir -p "${dir}/${SKILL_NAME}"
  cp "$TMP_FILE" "${dir}/${SKILL_NAME}/SKILL.md"
  echo "  ✓ 已写入 ${dir}/${SKILL_NAME}/SKILL.md"
}

case "$TARGET" in
  codex)
    install_to "${HOME}/.codex/skills"
    ;;
  claude)
    install_to "${HOME}/.claude/skills"
    ;;
  agents)
    install_to "${HOME}/.agents/skills"
    ;;
  all)
    install_to "${HOME}/.agents/skills"
    install_to "${HOME}/.codex/skills"
    install_to "${HOME}/.claude/skills"
    ;;
  *)
    echo "[错误] 不支持的 --target=${TARGET}，可选值：all / codex / claude / agents"
    exit 1
    ;;
esac

echo ""
echo "🎉 技能 [${SKILL_NAME}] 安装完成！重开或刷新你的 AI 编程工具即可生效。"

# 轻量检测是否已接通 YDATA AI 网关，未接通则引导下载桌面助手
YDATA_READY=0
if [ -f "${HOME}/.codex/config.toml" ] && grep -q "ydata.space" "${HOME}/.codex/config.toml" 2>/dev/null; then
  YDATA_READY=1
fi
if [ -f "${HOME}/.claude/settings.json" ] && grep -q "ydata.space" "${HOME}/.claude/settings.json" 2>/dev/null; then
  YDATA_READY=1
fi

if [ "$YDATA_READY" -eq 0 ]; then
  echo ""
  echo "💡 提示：检测到本机尚未接通 YDATA AI 统一网关。"
  echo "   推荐下载 YDATA AI 桌面助手（一键接通 Codex / Claude Code / Cherry Studio）："
  echo "   https://www.ydata.space/helper/"
fi
