#!/bin/bash
# auto-sync.sh — 同步本地内容到 GitHub 与 Cloudflare
#
# 用法:
#   bash scripts/auto-sync.sh            # 完整同步
#   bash scripts/auto-sync.sh --git-only # 只推 GitHub，不碰 Cloudflare
#
# 可选凭证文件 .sync.env（已 gitignore）:
#   CLOUDFLARE_API_TOKEN=...
#   CLOUDFLARE_ACCOUNT_ID=...
#
# 日志: auto-sync.log

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
LOG="$ROOT/auto-sync.log"
GIT_ONLY=0
[ "${1:-}" = "--git-only" ] && GIT_ONLY=1

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*" | tee -a "$LOG"; }

export PATH="/Users/yaodi/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
export GIT_TERMINAL_PROMPT=0

# wrangler 用独立的 home，避免污染用户目录；git 仍用真实 HOME 以读取凭据
WR_HOME="$ROOT/.wrangler-home"
export WRANGLER_HOME="$WR_HOME"

if [ -f "$ROOT/.sync.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$ROOT/.sync.env"
  set +a
fi

log "===== auto-sync start ====="

if [ ! -d .git ]; then
  log "ERROR: 不是 Git 仓库: $ROOT"
  exit 1
fi

GIT=(git -c http.version=HTTP/1.1 -c http.postBuffer=524288000 -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=25)

# ---------- 1. 提交本地改动 ----------
if [ -n "$(git status --porcelain)" ]; then
  git add -A 2>>"$LOG"
  if git diff --cached --quiet; then
    log "SKIP: 只有被忽略的文件"
  else
    MSG="chore: sync $(date '+%Y-%m-%d %H:%M')"
    git commit -m "$MSG" >>"$LOG" 2>&1 && log "COMMIT: $MSG" || log "ERROR: commit 失败"
  fi
else
  log "NOCHANGE: 工作区干净"
fi

# ---------- 2. 同步 GitHub ----------
PUSHED=0
for attempt in 1 2 3; do
  if "${GIT[@]}" pull --rebase --autostash origin main >>"$LOG" 2>&1; then
    break
  fi
  git rebase --abort 2>/dev/null
  log "WARN: git pull 第 ${attempt} 次失败（多为网络问题）"
  sleep 5
done

for attempt in 1 2 3; do
  if "${GIT[@]}" push origin main >>"$LOG" 2>&1; then
    log "PUSH: GitHub 已同步（第 ${attempt} 次尝试）"
    PUSHED=1
    break
  fi
  log "WARN: GitHub 推送第 ${attempt} 次失败，5 秒后重试"
  sleep 5
done

if [ "$PUSHED" = "0" ]; then
  log "ERROR: GitHub 推送连续失败；若提示 non-fast-forward，请手动 git pull --rebase 处理冲突"
fi

if [ "$GIT_ONLY" = "1" ]; then
  log "SKIP: --git-only，未处理 Cloudflare"
  log "===== auto-sync end ====="
  exit 0
fi

# ---------- 3. 构建 ----------
if ! node node_modules/typescript/bin/tsc -p frontend/tsconfig.json --noEmit >>"$LOG" 2>&1; then
  log "ERROR: TypeScript 检查未通过，跳过 Cloudflare 同步"
  log "===== auto-sync end ====="
  exit 1
fi
if ! node scripts/build.mjs >>"$LOG" 2>&1; then
  log "ERROR: 前端构建失败，跳过 Cloudflare 同步"
  log "===== auto-sync end ====="
  exit 1
fi
log "BUILD: 前端构建完成"

# ---------- 4. 部署 Worker + 同步 KV 内容 ----------
WRANGLER=(env HOME="$WR_HOME" XDG_CONFIG_HOME="$WR_HOME/.config" node node_modules/wrangler/bin/wrangler.js)

if ! "${WRANGLER[@]}" whoami 2>&1 | grep -q "You are logged in\|@"; then
  if [ -z "${CLOUDFLARE_API_TOKEN:-}" ]; then
    log "WARN: 未登录 Cloudflare，跳过部署与内容同步"
    log "      在 Cloudflare 控制台建 API Token 写入 .sync.env，或执行 npx wrangler login"
    log "===== auto-sync end ====="
    exit 0
  fi
fi

if "${WRANGLER[@]}" deploy >>"$LOG" 2>&1; then
  log "DEPLOY: Worker 已发布"
else
  log "ERROR: Worker 部署失败，见日志"
fi

# 用本地 shared/content.json 覆盖线上 KV，保证线上显示与本地一致
if "${WRANGLER[@]}" kv key put --binding=PORTFOLIO_KV content --path=shared/content.json --remote >>"$LOG" 2>&1; then
  log "KV: 已写入 shared/content.json"
else
  log "ERROR: KV 内容写入失败"
fi

if "${WRANGLER[@]}" kv key get --binding=PORTFOLIO_KV content --remote >>"$LOG" 2>&1; then
  log "VERIFY: KV 内容可读"
else
  log "WARN: KV 内容校验失败"
fi

log "===== auto-sync end ====="