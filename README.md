# Gitrospectiva

Retrospectiva anual do GitHub em formato de stories, em pt-BR, com persona de dev e Índice Vibecode.

A especificação do projeto fica em `SPEC.md`.

## Desenvolvimento

Requer Node 24 e pnpm.

```bash
pnpm install
cp .env.example .env.local   # preencha GITHUB_TOKEN (fine-grained, só leitura pública)
pnpm dev
```

- `pnpm test`: testes do construtor da retrospectiva (Vitest)
- `pnpm typecheck`: checagem de tipos
- `pnpm build`: build de produção

Em desenvolvimento a retrospectiva não fica em cache, então cada carregamento consulta o GitHub e mostra o código atual.

Para ver casos-limite sem depender de perfis reais, `pnpm dev` também serve perfis inventados (definidos em `src/lib/retrospective/fixtures.ts`), sem falar com o GitHub:

- `/2026/_fixture-cheio`: tudo preenchido, com nomes longos e números grandes
- `/2026/_fixture-poucos-repos`: menos de três repositórios e uma linguagem
- `/2026/_fixture-sem-linguagens`: repositórios sem linguagem e alcance só com seguidores
- `/2026/_fixture-muitos-seguidores`: só seguidores, na casa dos milhões
- `/2026/_fixture-sem-repos`: sem repositório público, estrela ou seguidor
- `/2026/_fixture-ano-vazio`: nenhuma contribuição no ano

O token do GitHub é lido só no servidor, de `GITHUB_TOKEN`, e nunca é versionado.
