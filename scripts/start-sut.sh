#!/usr/bin/env bash
set -euo pipefail
root="${1:-.sut}"
uat_revision=85af3ba875c88283615e22cb108f13e2fccaf0e9
if [[ ! -d "$root/.git" ]]; then
  git clone --quiet https://github.com/ttbhanh/eshop-sut.git "$root"
  git -C "$root" checkout --quiet --detach "$uat_revision"
fi
if [[ "$(git -C "$root" rev-parse HEAD)" != "$uat_revision" ]]; then
  echo "Unexpected EShop revision at $root" >&2
  exit 1
fi
if [[ ! -d "$root/backend/node_modules" ]]; then
  npm ci --prefix "$root/backend" --no-audit --no-fund
fi
exec node "$root/backend/server.js"
