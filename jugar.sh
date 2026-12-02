#!/usr/bin/env sh
set -eu
cd -- "$(dirname -- "$0")"
command -v node >/dev/null 2>&1 || { echo 'Instala Node.js para iniciar Caos Voxel.' >&2; exit 127; }
exec node serve.js
