#!/bin/sh
# Mostra a persona de uma amostra fixa de perfis públicos e a contagem por
# persona. Serve para ver a distribuição antes e depois de mexer na escolha de
# persona (src/lib/retrospective/persona.ts): no lançamento, o excesso de
# Artesão só apareceu por reclamação de quem recebeu.
# Uso: pnpm persona:sample [origem]   (padrão: produção; local: http://localhost:3210)
# Cada perfil fora do cache custa uma consulta ao GitHub com o token do site.
set -eu

origin=${1:-https://gitrospectiva.vercel.app}
year=2026
profiles="filipedeschamps lucasmontano diego3g maykbrito rafaballerini akitaonrails \
torvalds gaearon sindresorhus antfu yyx990803 kentcdodds tj leerob rauchg shadcn \
mattpocock t3dotgg pedroribeirodev omariosouto"

result=$(mktemp)
trap 'rm -f "$result"' EXIT

for profile in $profiles; do
  # A persona está na descrição que os robôs de rede social leem.
  persona=$(curl -s -m 90 -A "Twitterbot/1.0" "$origin/$year/$profile" |
    grep -o 'og:description" content="@[^ ]* foi [^"]* em '"$year" |
    sed -e 's/.* foi //' -e "s/ em $year\$//" || true)
  printf '%-22s %s\n' "$profile" "${persona:-(sem persona)}" | tee -a "$result"
done

echo
cut -c24- "$result" | sort | uniq -c | sort -rn
