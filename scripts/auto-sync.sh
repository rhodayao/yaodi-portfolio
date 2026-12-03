#!/bin/bash
# auto-sync.sh — 自动提交本地改动、推送 GitHub，并尝试部署 Cloudflare Worker
# 用法: bash scripts/auto-sync.sh
# 日志: 同仓库 auto-sync.log（已被 gitignore）

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
LOG="$ROOT/auto-sync.log"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }

log "===== auto-sync start ====="

if [ ! -d .git ]; then
  log "ERROR: 不是 Git 仓库: $ROOT"
  exit 1
fi

export GIT_TERMINAL_PROMPT=0
GIT=(git -c http.version=HTTP/1.1 -c http.postBuffer=524288000)

# 1) 工作区有改动则提交
if [ -n "$(git status --porcelain)" ]; then
  git add -A 2>>"$LOG"
  if git diff --cached --quiet; then
    log "SKIP: 只有被忽略的文件，无需提交"
  else
    MSG="chore: auto-sync $(date '+%Y-%m-%d %H:%M')"
    git commit -m "$MSG" >>"$LOG" 2>&1 && log "COMMIT: $MSG" || log "ERROR: commit 失败，见日志"
  fi
else
  log "NOCHANGE: 工作区干净"
fi

# 2) 先拉取远端（网页端改过配置时避免冲突），再推送
if "${GIT[@]}" pull --rebase --autostash origin main >>"$LOG" 2>&1; then
  if "${GIT[@]}" push origin main >>"$LOG" 2>&1; then
    log "PUSH: GitHub 推送成功"
    PUSHED=1
  else
    log "ERROR: GitHub 推送失败（可能是网络或凭证问题），见日志"
    PUSHED=0
  fi
else
  log "ERROR: git pull --rebase 失败，已跳过 push；如远端有冲突请手动处理"
  git rebase --abort 2>/dev/null
  PUSHED=0
fi

# 3) 部署 Cloudflare Worker（需要 wrangler 已登录或使用 CLOUDFLARE_API_TOKEN）
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ] || [ -f "$ROOT/.wrangler-home/.wrangler/config/default.toml" ]; then
  PATH="/Users/yaodi/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
  export HOME="$ROOT/.wrangler-home"
  export XDG_CONFIG_HOME="$ROOT/.wrangler-home/.config"
  export WRANGLER_HOME="$ROOT/.wrangler-home"
  if node node_modules/typescript/bin/tsc -p frontend/tsconfig.json --noEmit >>"$LOG" 2>&1 \
     && node scripts/build.mjs >>"$LOG" 2>&1 \
     && node node_modules/wrangler/bin/wrangler.js deploy >>"$LOG" 2>&1; then
    log "DEPLOY: Cloudflare Worker 部署成功"
  else
    log "WARN: Cloudflare 部署失败或跳过（若已连接 GitHub 自动构建，push 成功即会自动部署）"
  fi
else
  if [ "$PUSHED" = "1" ]; then
    log "DEPLOY: 未配置 wrangler 登录；如 Workers 已连接 GitHub，推送即触发自动构建部署"
  else
    log "DEPLOY: 跳过（本次没有新提交推送到 GitHub）"
  fi
fi

log "===== auto-sync end ====="
