#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
command -v docker >/dev/null
docker compose version >/dev/null
# Build a unique image before replacing the running container.
tag="vps-demo:deploy-$(date -u +%Y%m%d%H%M%S)-$$"
previous_id="$(docker compose ps -q app | head -n 1)"
previous_image=""
if [[ -n "$previous_id" ]]; then
  previous_image="$(docker inspect --format '{{.Image}}' "$previous_id")"
  docker tag "$previous_image" "vps-demo:rollback-$$"
fi
docker build -t "$tag" .
export APP_IMAGE="$tag"
if docker compose up -d --no-build --wait --wait-timeout 60 app; then
  echo "Deployment healthy: $tag"
else
  echo "Deployment failed." >&2
  if [[ -n "$previous_image" ]]; then
    export APP_IMAGE="vps-demo:rollback-$$"
    docker compose up -d --no-build --wait --wait-timeout 60 app
    echo "Previous image restored." >&2
  else
    docker compose stop app || true
  fi
  exit 1
fi
