#!/bin/sh
set -e
node /docker/inject-runtime-env.mjs
exec node server.js