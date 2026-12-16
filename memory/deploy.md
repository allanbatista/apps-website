# Deploy e operação

## Hospedagem configurada

Configuração em `wrangler.jsonc` (assets estáticos, sem Worker/backend):

- Worker: `apps-website` (mesmo `name` de `package.json`).
- Saída: `assets.directory: "./dist"` (gerado por `pnpm build`), `html_handling: "auto-trailing-slash"` e `not_found_handling: "single-page-application"` (fallback SPA para URLs diretas e estado 404 do site).
- Domínio: `routes: [{ "pattern": "apps.allanbatista.com.br", "custom_domain": true }]` — o `wrangler deploy` associa o Worker ao domínio na zona ativa `allanbatista.com.br`.
- Sem `main`, `assets.binding` ou `account_id` no arquivo; `workers_dev: false` e `preview_urls: false` (o site existe apenas em `apps.allanbatista.com.br`).
- `public/_headers` é copiado para `dist/_headers` pelo Vite e define CSP própria (sem `cloudflareinsights`), `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e cache de assets/HTML.

Ferramenta: `wrangler@4.173.1` fixo em `devDependencies` (script `deploy: wrangler deploy`).

## Credenciais (somente em ambiente)

Antes do deploy, exporte na sessão/execução:

- `CLOUDFLARE_API_TOKEN` — token com permissão de Workers.
- `CLOUDFLARE_ACCOUNT_ID` — id da conta Cloudflare.

Nunca salve token, conta ou segredo em arquivo do repositório. `.env` e `.dev.vars` estão no `.gitignore` e não devem ser versionados nem criados para publicar. O fluxo não usa `wrangler login`.

## CI/CD (GitHub Actions)

- `.github/workflows/ci.yaml` — `on: pull_request [opened, synchronize, reopened, ready_for_review]` e `push` em `main`. Job `test` ignora PR draft e roda `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `playwright install --with-deps chromium` e `pnpm test:e2e`.
- `.github/workflows/cd.yaml` — `on: workflow_run [completed]` do workflow `CI` em `main`; só executa quando `conclusion == 'success'` e `event == 'push'`. Faz checkout do `head_sha` testado, `pnpm install --frozen-lockfile`, `pnpm build` e `pnpm run deploy` com `secrets.CLOUDFLARE_API_TOKEN` e `secrets.CLOUDFLARE_ACCOUNT_ID` no environment `production`. Concorrência `cd-production` sem cancelamento.
- Requisitos no GitHub: secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` (repositório ou environment `production`).

## Publicação manual (emergência)

Pré-condições: `pnpm typecheck`, `pnpm lint`, `pnpm test` e `pnpm build` verdes; `dist/index.html` e `dist/_headers` presentes. O script de deploy nunca é chamado por `build`, `test`, `preview` ou `test:e2e`.

```bash
pnpm build
pnpm run deploy
```

Use sempre `pnpm run deploy`, com `run` explícito (sem o atalho embutido do pnpm para workspaces). O comando publica `dist/` no Worker `apps-website` e associa o domínio customizado `apps.allanbatista.com.br`; a saída deve reportar o Worker e o domínio.

## Verificação pós-deploy

1. Conferir HTTP 200 nas rotas:

```bash
for path in / /mata-barata /mata-barata/politica-de-privacidade /mata-barata/termos-de-uso /melodia-do-sorriso /melodia-do-sorriso/politica-de-privacidade /melodia-do-sorriso/termos-de-uso /mata-barata/ /nao-existe; do
  curl -s -o /dev/null -w "%{http_code} https://apps.allanbatista.com.br$path\n" "https://apps.allanbatista.com.br$path"
done
```

2. Conferir o header `Content-Security-Policy` na resposta do domínio e a ausência de `cloudflareinsights` no HTML.

```bash
curl -sI https://apps.allanbatista.com.br/ | grep -i content-security-policy
curl -s https://apps.allanbatista.com.br/ | grep -c cloudflareinsights
```

3. Rodar a suíte E2E contra o domínio público (fallback SPA, metadados, 404 e acessibilidade):

```bash
E2E_BASE_URL=https://apps.allanbatista.com.br pnpm test:e2e
```

O `/nao-existe` deve devolver HTTP 200 com o estado 404 do site (título "Página não encontrada — Apps", `noindex` e link "Ir para o início"); `/mata-barata/` deve renderizar a mesma página de `/mata-barata` com URL canonicalizada.

## Rollback

Não há dados persistidos nem backend; o rollback é publicado a partir do código:

1. Faça checkout de uma revisão anterior com build válido.
2. Rode `pnpm build`.
3. Rode `pnpm run deploy` com as credenciais em ambiente.
4. Repita a verificação pós-deploy (curl nas rotas, CSP presente, sem `cloudflareinsights`, `E2E_BASE_URL=https://apps.allanbatista.com.br pnpm test:e2e`).

Alternativamente, se a versão instalada do wrangler oferecer esse fluxo para assets, use `wrangler deployments list` / `wrangler rollbacks` para republicar uma versão anterior e revalide com os mesmos curls e E2E.

## Solução de problemas

- **URL direta devolve 404 do servidor**: confirmar que `wrangler.jsonc` mantém `not_found_handling: "single-page-application"` e que o deploy publicado veio de `dist/` atualizado.
- **CSP quebra um recurso legítimo**: inspecionar console/Network e ajustar a diretiva mínima em `public/_headers`, rebuildar, redeployar e repetir a verificação.
- **DNS/certificado do domínio em propagação**: aguardar e repetir `curl`/E2E; não criar registros DNS manualmente.
- **Falha em `pnpm run deploy` por credencial**: confirmar `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no ambiente; nunca gravá-las no repositório.
