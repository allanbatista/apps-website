# memory/ — documentação operacional do apps-website

Índice da documentação de manutenção do portal `apps.allanbatista.com.br`.

| Arquivo | Conteúdo |
| --- | --- |
| [portal.md](./portal.md) | Arquitetura do portal, rotas, metadados, layout, acessibilidade e testes |
| [catalogo-de-apps.md](./catalogo-de-apps.md) | Fonte única de fatos dos apps e passo a passo para adicionar um app novo |
| [politicas.md](./politicas.md) | Políticas de privacidade e termos de uso: conteúdo, versões e edição |
| [deploy.md](./deploy.md) | Worker `apps-website`, domínio `apps.allanbatista.com.br`, publicação e rollback |

## Convenções

- Documentação em português do Brasil.
- Nenhum segredo, token, credencial ou URL privada de app é registrado aqui ou em qualquer arquivo do repositório; credenciais de deploy ficam apenas em variáveis de ambiente da execução.
- Fatos de cada app vivem em `src/data/apps.ts`; texto de políticas/termos vive em `src/data/policies/`. Títulos e descrições normativos vivem em `src/lib/meta.ts`.
- Scripts reais estão em `package.json`; os comandos documentados são `pnpm dev`, `pnpm build`, `pnpm preview`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` e `pnpm run deploy`.

## Atalhos

```bash
pnpm dev                     # servidor de desenvolvimento
pnpm test                    # testes unitários (Vitest)
pnpm test:e2e                # E2E (Playwright + axe) contra o preview
pnpm typecheck && pnpm lint  # verificação estática
pnpm build && pnpm preview   # build e preview em http://localhost:4173
pnpm run deploy              # publica dist/ no Cloudflare (requer env)
```
