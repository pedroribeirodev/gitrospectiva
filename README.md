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

O token do GitHub é lido só no servidor, de `GITHUB_TOKEN`, e nunca é versionado.
