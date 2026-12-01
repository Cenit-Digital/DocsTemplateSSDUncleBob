#!/usr/bin/env bash
set -euo pipefail

scanner=${1:?falta Gitleaks}
modo=${2:?falta el modo}
git rev-parse --verify 'HEAD^{commit}' > /dev/null
"$scanner" dir --redact --no-banner .
case "$modo" in
  full) opciones=(--full-history --all --diff-filter=tuxdb) ;;
  affected)
    [[ ${BASE:-} =~ ^[0-9a-f]{40}$ && ${HEAD:-} =~ ^[0-9a-f]{40}$ ]]
    opciones=("$BASE..$HEAD")
    ;;
  *) exit 2 ;;
esac
# Gitleaks 8.30.1 puede devolver 0 cuando su proceso Git falla a mitad del parche.
git log --no-ext-diff -p -U0 "${opciones[@]}" > /dev/null
exec "$scanner" git --redact --no-banner --log-opts="${opciones[*]}" .
