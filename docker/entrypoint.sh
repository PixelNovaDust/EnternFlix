#!/bin/sh
# shellcheck shell=sh
set -e

# Runtime configuration for the standalone Next.js image.
#
# NEXT_PUBLIC_* values are compiled into the bundle at build time, so the image
# is built with fixed placeholders and this script swaps them for the values in
# the container environment (compose `env_file`, `docker run -e`, ...) before
# the server starts. One image therefore serves every environment.
#
# The environment of a container is fixed when it is created, so to change a
# value edit the env file and recreate the container:
#   docker compose up -d --force-recreate

node /docker/inject-runtime-env.mjs

exec node server.js
