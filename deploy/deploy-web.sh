#!/usr/bin/env bash
# Server-side deploy of one website release. Run as root (via sudo) by push-web.sh:
#
#   sudo bash deploy-web.sh v1.0.0 [SRC_DIR]
#
# Flow: precheck API -> install release dir -> npm ci -> next build (on this
# server, with /etc/macho-halisi/web.env) -> flip `current` symlink -> restart ->
# health check -> AUTO-ROLLBACK to the previous release if it is unhealthy.
# Previous releases are kept (3) so a manual rollback is just:
#   sudo bash deploy-web.sh <older-tag>      # re-activates it without rebuilding
set -euo pipefail

TAG="${1:-}"
SRC_DIR="${2:-/tmp/macho-web-release/$TAG}"
WEB_USER=machohalisi-web
BASE=/opt/macho-halisi-web
RELEASES=$BASE/releases
CURRENT=$BASE/current
ENV_FILE=/etc/macho-halisi/web.env
SERVICE=macho-halisi-web
API_HEALTH=http://127.0.0.1:4000/health
WEB_URL=http://127.0.0.1:3000
KEEP=3

die() { echo "✗ $*" >&2; exit 1; }
log() { echo "→ $*"; }

[ "$(id -u)" -eq 0 ] || die "run as root (sudo)"
[[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "usage: deploy-web.sh vMAJOR.MINOR.PATCH [src-dir]"
[ -f "$ENV_FILE" ] || die "missing $ENV_FILE (copy deploy/web.env.example and fill it in)"
id "$WEB_USER" >/dev/null 2>&1 || die "user $WEB_USER does not exist (run the provisioning script first)"
[ -d "$BASE" ] || die "$BASE does not exist (run the provisioning script first)"
[ -f /etc/systemd/system/$SERVICE.service ] || die "$SERVICE.service is not installed"

REL=$RELEASES/$TAG
# A failed build must not leave a half-built directory behind.
trap 'rm -rf "$REL.partial"' EXIT
PREV=""
[ -L "$CURRENT" ] && PREV="$(readlink -f "$CURRENT")"

# The API must be up: `next build` pre-renders pages from it, and a build made
# while the API is down would fail (or worse, bake in nothing useful).
log "Checking the API is healthy ($API_HEALTH)"
curl -fsS -m 10 "$API_HEALTH" >/dev/null || die "API is not healthy; refusing to build"

build_release() {
  [ -d "$SRC_DIR" ] || die "release source not found: $SRC_DIR"
  [ -f "$SRC_DIR/package.json" ] || die "$SRC_DIR does not look like the website source"
  log "Installing source into $REL"
  rm -rf "$REL.partial"
  mkdir -p "$RELEASES"
  cp -a "$SRC_DIR" "$REL.partial"
  chown -R "$WEB_USER:$WEB_USER" "$REL.partial"

  # Keep the optimised-image cache from the previous release: a cold cache makes
  # the first visitors wait for AVIF/WebP generation of every photo.
  if [ -n "$PREV" ] && [ -d "$PREV/.next/cache/images" ]; then
    log "Carrying over the image cache from $(basename "$PREV")"
    mkdir -p "$REL.partial/.next/cache"
    cp -a "$PREV/.next/cache/images" "$REL.partial/.next/cache/images" || true
    chown -R "$WEB_USER:$WEB_USER" "$REL.partial/.next"
  fi

  log "npm ci + next build as $WEB_USER (this takes a few minutes)"
  # sudo drops the environment, so web.env is loaded inside the shell.
  sudo -u "$WEB_USER" env "DEPLOYMENT_VERSION=$TAG" "HOME=/var/lib/$WEB_USER" bash -c '
    set -euo pipefail
    cd "$1"
    set -a; . "$2"; set +a
    export NODE_OPTIONS=--max-old-space-size=4096
    # web.env sets NODE_ENV=production, which would make npm skip devDependencies,
    # but the build needs them (Tailwind/PostCSS, TypeScript). Keep them installed.
    npm ci --include=dev --no-audit --no-fund
    npm run build
  ' _ "$REL.partial" "$ENV_FILE"

  echo "$TAG" > "$REL.partial/.release"
  mv -T "$REL.partial" "$REL"
}

if [ -f "$REL/.release" ] && [ -f "$REL/.next/BUILD_ID" ]; then
  log "$TAG is already built; re-activating it (no rebuild)"
else
  rm -rf "$REL"
  build_release
fi

health_ok() {
  # Up, serving the homepage and the list page, AND really the release we just
  # activated (Next stamps data-dpl-id on <html>; dots in the tag become underscores, see next.config.ts).
  # (Capture first: `curl | grep -q` can fail under pipefail when grep exits early.)
  local body
  body="$(curl -fsS -m 15 "$WEB_URL/" 2>/dev/null)" || return 1
  grep -q "data-dpl-id=\"${1//[^A-Za-z0-9_-]/_}\"" <<<"$body" || return 1
  curl -fsS -m 15 -o /dev/null "$WEB_URL/itineraries" || return 1
}

activate() {
  ln -sfn "$1" "$BASE/current.new"
  mv -T "$BASE/current.new" "$CURRENT"
  systemctl enable "$SERVICE" >/dev/null 2>&1
  systemctl restart "$SERVICE"
}

wait_healthy() {
  local tag="$1" i
  for i in $(seq 1 30); do
    if health_ok "$tag"; then return 0; fi
    sleep 2
  done
  return 1
}

log "Activating $TAG"
activate "$REL"
if wait_healthy "$TAG"; then
  log "✓ $TAG is healthy"
else
  echo "✗ $TAG failed its health check" >&2
  journalctl -u "$SERVICE" --no-pager -n 25 >&2 || true
  if [ -n "$PREV" ] && [ -d "$PREV" ] && [ "$PREV" != "$REL" ]; then
    PREV_TAG="$(basename "$PREV")"
    echo "↩ Rolling back to $PREV_TAG" >&2
    activate "$PREV"
    if wait_healthy "$PREV_TAG"; then
      echo "↩ Rolled back; $PREV_TAG is serving again. $TAG is left in $RELEASES for inspection." >&2
    else
      echo "‼ Rollback target $PREV_TAG is ALSO unhealthy. Check: journalctl -u $SERVICE" >&2
    fi
  else
    echo "‼ No previous release to roll back to; the service is left running the failed release." >&2
  fi
  exit 1
fi

# Keep the newest $KEEP releases (always keeping current and the previous one).
log "Pruning old releases (keeping $KEEP)"
cd "$RELEASES"
ls -1dt v*/ 2>/dev/null | sed 's#/$##' | tail -n +$((KEEP + 1)) | while read -r old; do
  full="$RELEASES/$old"
  [ "$full" = "$(readlink -f "$CURRENT")" ] && continue
  [ -n "$PREV" ] && [ "$full" = "$PREV" ] && continue
  log "  removing $old"
  rm -rf "$full"
done

echo "✓ Deployed $TAG  (current → $(readlink -f "$CURRENT"))"
