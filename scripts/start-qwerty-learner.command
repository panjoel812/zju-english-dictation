#!/bin/zsh

set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$PROJECT_DIR"

if [[ ! -d node_modules ]]; then
  echo "请先在项目目录运行 npx --yes yarn@1.22.22 install --frozen-lockfile 安装依赖。"
  read -r "?按回车键退出..."
  exit 1
fi

PORT=5174
URL="http://127.0.0.1:${PORT}/"

if curl -fsS "$URL" >/dev/null 2>&1; then
  echo "ZED 已在运行 ${URL}"
  open "$URL"
  exit 0
fi

echo "正在启动 ZED..."
echo "访问地址: ${URL}"
(sleep 2; open "$URL") &
npm run dev -- --host 127.0.0.1 --port "$PORT"
