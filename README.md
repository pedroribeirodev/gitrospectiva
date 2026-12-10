# Gitrospectiva

Retrospectiva anual do GitHub em formato de stories, em pt-BR, com persona de dev e Índice Vibecode.

**Site: <https://gitrospectiva.vercel.app>**

Digite um username do GitHub e veja o ano daquele perfil em `/2026/username`. Não tem login e só lê dados públicos.

O card-resumo de cada perfil é uma imagem em `/2026/username/card.png`: é a pré-visualização do link no X e no LinkedIn e o arquivo do botão de download.

A especificação do projeto fica em `SPEC.md`.

## Rodando localmente

Requer Node 24 e pnpm.

```bash
pnpm install
cp .env.example .env.local   # preencha GITHUB_TOKEN (fine-grained, só leitura pública)
pnpm dev
```

Abra <http://localhost:3000>. Sem token dá para ver só os perfis inventados listados abaixo.

- `pnpm test`: testes do construtor da retrospectiva e da regra do endereço canônico (Vitest)
- `pnpm typecheck`: checagem de tipos
- `pnpm test:e2e`: abre cada perfil de fixture em nove telas de celular e três de computador e falha se algum slide não couber, se algum botão estiver coberto, se a imagem do card não sair ou se o endereço com maiúsculas não redirecionar por HTTP (Playwright; na primeira vez, rode `pnpm exec playwright install chromium`)
- `pnpm persona:sample [origem]`: mostra a persona de uma amostra fixa de perfis reais e a contagem por persona (produção por padrão); para comparar antes e depois de mexer na escolha de persona
- `pnpm build`: build de produção; `pnpm start` serve esse build, com cache e sem os perfis inventados, como na Vercel

Em desenvolvimento a retrospectiva não fica em cache, então cada carregamento consulta o GitHub e mostra o código atual.

Para ver casos-limite sem depender de perfis reais, `pnpm dev` também serve perfis inventados (definidos em `src/lib/retrospective/fixtures.ts`), sem falar com o GitHub:

- `/2026/_fixture-cheio`: tudo preenchido, com nomes longos, números grandes e Índice Vibecode acima do limiar
- `/2026/_fixture-dupla`: Índice Vibecode com alguma coautoria de IA, de uma ferramenta só; commits sem fuso do autor, então sem hora favorita
- `/2026/_fixture-artesanal`: Índice Vibecode com 0% e nenhum sinal de IA
- `/2026/_fixture-disfarcado`: 0% de coautoria, mas com arquivo de instrução para agentes
- `/2026/_fixture-sem-amostra`: a amostra de commits não pôde ser lida
- `/2026/_fixture-poucos-repos`: menos de três repositórios, uma linguagem e amostra de commits insuficiente
- `/2026/_fixture-sem-linguagens`: repositórios sem linguagem e alcance só com seguidores
- `/2026/_fixture-muitos-seguidores`: só seguidores, na casa dos milhões
- `/2026/_fixture-sem-repos`: sem repositório público, estrela ou seguidor; Índice Vibecode sem dados
- `/2026/_fixture-ano-vazio`: nenhuma contribuição no ano

## Custo na API do GitHub

Cada perfil sem cache custa duas requisições GraphQL: a do perfil e a da amostra de commits (até 100 commits do autor em cada um dos 5 repositórios públicos com mais commits no ano). Medido em 09/12/2026 com perfis pequenos e grandes, cada uma consome 1 ponto do limite de 5.000 pontos por hora do token: 2 pontos por perfil, ou cerca de 2.500 perfis novos por hora. Com o cache de 24 horas, isso comporta milhares de perfis por dia com um token.

Em desenvolvimento, o custo de cada consulta aparece no log do servidor (`custo N, restam M pontos na hora`).

O token do GitHub é lido só no servidor, de `GITHUB_TOKEN`, e nunca é versionado.

## Produção

O site roda na Vercel. O deploy precisa de uma única variável de ambiente, `GITHUB_TOKEN`, configurada no painel do projeto (Settings → Environment Variables) com um token fine-grained somente leitura de dados públicos, de preferência de uma conta dedicada. O valor fica só lá: nunca no repositório.

As métricas de acesso vêm do Vercel Analytics (`@vercel/analytics`, montado no layout raiz). Ele só envia dados nos deploys da Vercel (em desenvolvimento apenas registra no console) e precisa estar habilitado na aba Analytics do projeto na Vercel.
