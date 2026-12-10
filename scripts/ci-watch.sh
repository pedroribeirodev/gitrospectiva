#!/bin/sh
# Acompanha o CI do commit atual até terminar. Sai com erro se algum job falhar,
# mostrando só o log dos passos que falharam.
# Uso: pnpm ci:watch (depois de `git push`).
set -eu

sha=$(git rev-parse HEAD)

# Logo depois do push a execução ainda pode não existir: tenta por até um minuto.
attempt=0
run_id=""
while [ -z "$run_id" ] && [ "$attempt" -lt 12 ]; do
  run_id=$(gh run list --commit "$sha" --limit 1 --json databaseId --jq '.[0].databaseId // empty')
  if [ -z "$run_id" ]; then
    attempt=$((attempt + 1))
    sleep 5
  fi
done

if [ -z "$run_id" ]; then
  echo "Nenhuma execução do CI para o commit $sha. O push chegou ao GitHub?" >&2
  exit 1
fi

if gh run watch "$run_id" --exit-status >/dev/null 2>&1; then
  gh run view "$run_id" --json jobs --jq '.jobs[] | "\(.name): \(.conclusion)"'
  exit 0
fi

gh run view "$run_id" --json jobs --jq '.jobs[] | "\(.name): \(.conclusion)"'
gh run view "$run_id" --log-failed | grep -v "Reduced Motion" | tail -60
exit 1
