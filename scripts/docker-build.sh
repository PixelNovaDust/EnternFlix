#!/usr/bin/env bash
# Build the EnternFlix image with buildx.
#
# The image is environment-agnostic: NEXT_PUBLIC_* values are read from the
# container environment at startup (see docker/entrypoint.sh), so nothing from
# an env file is baked in.
#
# Tag format:  <image>:v<version>-<9 hex chars of the git commit>
#              e.g. enternflix:v1.0.0-65ad8e6fa
#
# Usage:
#   scripts/docker-build.sh [options]
#
# Options:
#   -v, --version <x.y.z>   App version (default: .version.<env>)
#   -e, --env <dev|prod>    Which .version.<env> file to read (default: prod)
#   -i, --image <name>      Image name, optionally with a registry
#                           (default: $IMAGE_NAME or "enternflix")
#       --platform <list>   buildx platforms, e.g. linux/amd64,linux/arm64
#                           (default: the host's native platform)
#       --push              Push to the registry instead of loading locally
#       --latest            Also tag <image>:latest
#       --allow-dirty       Build from a dirty tree (tag gets a "-dirty" suffix;
#                           never allowed together with --push)
#   -h, --help              Show this help
#
# Prints the final image reference on the last line of stdout.
set -euo pipefail

SHA_LENGTH=9

cd "$(dirname "${BASH_SOURCE[0]}")/.."

usage() { sed -n '2,/^set -euo/p' "$0" | sed '$d' | sed 's/^# \{0,1\}//'; }
die() { echo "error: $*" >&2; exit 1; }

version="${VERSION:-}"
env_name="prod"
image="${IMAGE_NAME:-enternflix}"
platform=""
push=false
latest=false
allow_dirty=false

while [ $# -gt 0 ]; do
  case "$1" in
    -v|--version)  version="${2:?--version needs a value}"; shift 2 ;;
    -e|--env)      env_name="${2:?--env needs a value}"; shift 2 ;;
    -i|--image)    image="${2:?--image needs a value}"; shift 2 ;;
    --platform)    platform="${2:?--platform needs a value}"; shift 2 ;;
    --push)        push=true; shift ;;
    --latest)      latest=true; shift ;;
    --allow-dirty) allow_dirty=true; shift ;;
    -h|--help)     usage; exit 0 ;;
    *)             die "unknown option: $1 (see --help)" ;;
  esac
done

command -v docker >/dev/null || die "docker is not installed"
docker buildx version >/dev/null 2>&1 || die "docker buildx is not available"
git rev-parse --git-dir >/dev/null 2>&1 || die "not inside a git repository"

if [ -z "$version" ]; then
  version_file=".version.${env_name}"
  [ -f "$version_file" ] || die "no --version given and $version_file not found"
  version="$(tr -d '[:space:]' < "$version_file")"
fi
version="${version#v}"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.-]+)?$ ]] \
  || die "version '$version' is not semver (expected x.y.z)"

sha="$(git rev-parse --short="$SHA_LENGTH" HEAD)"
tag="v${version}-${sha}"

if [ -n "$(git status --porcelain)" ]; then
  $push && die "refusing to push: working tree has uncommitted changes"
  $allow_dirty || die "working tree has uncommitted changes (commit them or pass --allow-dirty)"
  tag="${tag}-dirty"
fi

if [ -z "$platform" ]; then
  case "$(uname -m)" in
    arm64|aarch64) platform="linux/arm64" ;;
    *)             platform="linux/amd64" ;;
  esac
fi

ref="${image}:${tag}"
tags=(--tag "$ref")
$latest && tags+=(--tag "${image}:latest")

output=(--load)
if $push; then
  output=(--push)
elif [[ "$platform" == *,* ]]; then
  die "multi-platform builds cannot be loaded locally; add --push or pick one --platform"
fi

echo ">> building $ref ($platform)" >&2
docker buildx build \
  --file Dockerfile \
  --platform "$platform" \
  "${tags[@]}" \
  --build-arg "APP_VERSION=${tag}" \
  --build-arg "APP_ENV=${env_name}" \
  --label "org.opencontainers.image.title=enternflix" \
  --label "org.opencontainers.image.version=${tag}" \
  --label "org.opencontainers.image.revision=$(git rev-parse HEAD)" \
  --label "org.opencontainers.image.created=$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  "${output[@]}" \
  . >&2

echo ">> done. run it with:" >&2
echo "   ENTERNFLIX_IMAGE=${ref} docker compose up -d" >&2
echo "$ref"
