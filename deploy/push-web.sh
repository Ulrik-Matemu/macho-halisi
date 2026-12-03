#!/usr/bin/env bash
# Deploy a tagged website release to the client server from your laptop.
#
#   bash deploy/push-web.sh v1.0.0
#
# Safety rules (the script refuses otherwise):
#   * the tag must exist locally AND on origin (so every deploy is traceable)
#   * the working tree must be clean and HEAD must be exactly that tag
# Only `git archive <tag>` is uploaded, never your working tree, .env or
# node_modules, and nothing needs GitHub credentials on the server.
# You are asked once for the webdev sudo password.
set -euo pipefail

TAG="${1:-}"
HOST="${HOST:-macho-staging}"
cd "$(dirname "$0")/.."

die() { echo "✗ $*" >&2; exit 1; }

[[ "$TAG" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "usage: bash deploy/push-web.sh vMAJOR.MINOR.PATCH"
git rev-parse -q --verify "refs/tags/$TAG" >/dev/null || die "tag $TAG does not exist locally"
[ -z "$(git status --porcelain)" ] || die "working tree is not clean; commit or stash first (deploys come from tags only)"
[ "$(git rev-parse HEAD)" = "$(git rev-list -n1 "$TAG")" ] || die "HEAD is not at $TAG (run: git checkout $TAG)"
git ls-remote --exit-code --tags origin "refs/tags/$TAG" >/dev/null 2>&1 || die "tag $TAG is not on origin (run: git push origin $TAG)"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
echo "→ Exporting $TAG"
git archive "$TAG" | tar -x -C "$TMP"

echo "→ Uploading to $HOST:/tmp/macho-web-release/$TAG"
ssh "$HOST" "mkdir -p /tmp/macho-web-release/$TAG"
rsync -az --delete "$TMP"/ "$HOST":/tmp/macho-web-release/"$TAG"/

echo "→ Building and activating on the server (sudo password for webdev)"
ssh -t "$HOST" "sudo bash /tmp/macho-web-release/$TAG/deploy/deploy-web.sh $TAG && rm -rf /tmp/macho-web-release/$TAG"
