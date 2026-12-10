#!/bin/sh
# Acompanha o CI do commit atual até terminar. Sai com 1 se algum job falhar,
# mostrando só o log dos passos que falharam, e com 2 se não conseguir
# consultar o GitHub (rede, autenticação): isso não é CI vermelho.
# Uso: pnpm ci:watch (depois de `git push`).
set -eu

sha=$(git rev-parse HEAD)

# Logo depois do push a execução ainda pode não existir: tenta por até um minuto.
attempt=0
run_id=""
while [ -z "$run_id" ] && [ "$attempt" -lt 12 ]; do
  run_id=$(gh run list --commit "$sha" --limit 1 --json databaseId --jq '.[0].databaseId // empty') || {
    echo "Não consegui consultar o GitHub. Confira a rede e o \`gh auth status\`." >&2
    exit 2
  }
  if [ -z "$run_id" ]; then
    attempt=$((attempt + 1))
    sleep 5
  fi
done

if [ -z "$run_id" ]; then
  echo "Nenhuma execução do CI para o commit $sha. O push chegou ao GitHub?" >&2
  exit 1
fi

# O acompanhamento é só espera: o resultado é lido depois, da própria execução,
# para que uma falha do `gh` no meio do caminho não passe por CI vermelho.
gh run watch "$run_id" >/dev/null 2>&1 || true

conclusion=$(gh run view "$run_id" --json conclusion --jq '.conclusion') || {
  echo "Não consegui ler o resultado da execução $run_id. Confira a rede e o \`gh auth status\`." >&2
  exit 2
}

gh run view "$run_id" --json jobs --jq '.jobs[] | "\(.name): \(.conclusion)"'
[ "$conclusion" = "success" ] && exit 0

if [ -z "$conclusion" ]; then
  echo "A execução $run_id ainda não terminou: o acompanhamento foi interrompido." >&2
  exit 2
fi

gh run view "$run_id" --log-failed | grep -v "Reduced Motion" | tail -60
exit 1
