#!/usr/bin/env bash
set -euo pipefail

scanner=${1:?falta el ejecutable de Gitleaks}
control=$(realpath "$(dirname "$0")/escanear-secretos.sh")
carpeta=$(mktemp -d)
trap 'rc=$?; if (( rc != 0 )) && [[ -f "$carpeta/resultado" ]]; then cat "$carpeta/resultado" >&2; fi; rm -rf -- "$carpeta"' EXIT
mkdir "$carpeta/repo"
cd "$carpeta/repo"
git init -q
git config user.name Prueba
git config user.email ci@example.invalid
printf '%s\n' '[[rules]]' 'id="prueba"' 'description="prueba"' 'regex="marcador-de-prueba-local"' > "$carpeta/regla.toml"
export GITLEAKS_CONFIG="$carpeta/regla.toml"
printf 'texto de prueba\n' > README.md
git add README.md
git commit -qm base
base=$(git rev-parse HEAD)
bash "$control" "$scanner" full
printf 'marcador-de-prueba-local\n' > ejemplo
git add ejemplo
git commit -qm marcador
git rm -q ejemplo
git commit -qm retirada
head=$(git rev-parse HEAD)
debe_fallar() {
  if "$@" > "$carpeta/resultado" 2>&1; then
    echo 'La comprobación aceptó un caso que debía rechazar' >&2
    exit 1
  fi
}
printf 'marcador-de-prueba-local\n' > nuevo
debe_fallar env BASE="$head" HEAD="$head" bash "$control" "$scanner" affected
grep -q 'leaks found' "$carpeta/resultado"
rm nuevo
debe_fallar env BASE="$base" HEAD="$head" bash "$control" "$scanner" affected
grep -q 'leaks found' "$carpeta/resultado"
debe_fallar env BASE="$base" HEAD=ffffffffffffffffffffffffffffffffffffffff bash "$control" "$scanner" affected
debe_fallar env LC_ALL=C GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 GIT_TEST_ASSUME_DIFFERENT_OWNER=1 bash "$control" "$scanner" full
grep -q 'dubious ownership' "$carpeta/resultado"

# Objeto de una revisión anterior en un repositorio efímero con historial limpio.
mkdir "$carpeta/incompleto"
cd "$carpeta/incompleto"
git init -q
git config user.name Prueba
git config user.email ci@example.invalid
printf 'primera versión\n' > archivo
git add archivo
git commit -qm primera
base=$(git rev-parse HEAD)
blob=$(git rev-parse HEAD:archivo)
printf 'segunda versión\n' > archivo
git add archivo
git commit -qm segunda
head=$(git rev-parse HEAD)
rm -- ".git/objects/${blob:0:2}/${blob:2}"
debe_fallar bash "$control" "$scanner" full
debe_fallar env BASE="$base" HEAD="$head" bash "$control" "$scanner" affected
