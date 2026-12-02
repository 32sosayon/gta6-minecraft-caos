#!/usr/bin/env sh
set -eu
cd -- "$(dirname -- "$0")"
case "${1:-}" in
    --help|-h) echo 'Uso: sh jugar.sh [--check]. PORT cambia el puerto (8080).'; exit 0;;
    ''|--check) ;;
    *) echo 'Opción desconocida. Usa --help.' >&2; exit 2;;
esac
case "${PORT:-8080}" in ''|*[!0-9]*) echo 'PORT debe ser un puerto numérico (1024 a 65535).' >&2; exit 2;; esac
port=${PORT:-8080}
if ! [ "$port" -ge 1024 ] || ! [ "$port" -le 65535 ]; then
    echo 'PORT debe estar entre 1024 y 65535.' >&2; exit 2
fi
command -v node >/dev/null 2>&1 || { echo 'Instala Node.js para iniciar Caos Voxel.' >&2; exit 127; }
for file in serve.js www/index.html www/lib/three.min.js www/mapa_compartido.js; do
    if [ ! -s "$file" ]; then
        echo "Falta $file. Recupera los archivos de la misma rama respetando mayúsculas y minúsculas." >&2
        exit 1
    fi
done
if [ "${1:-}" = --check ]; then
    node --check serve.js
    node --check www/mapa_compartido.js
    echo 'Arranque local: servidor y archivos básicos verificados.'
    exit 0
fi
HOST=127.0.0.1 PORT=$port exec node serve.js
