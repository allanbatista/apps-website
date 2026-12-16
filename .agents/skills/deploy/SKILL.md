---
name: deploy
description: Operação de deploy do portal apps-website (Cloudflare Workers assets-only, domínio apps.allanbatista.com.br) via CI/CD do GitHub Actions. Use para rodar o gate local com act antes de marcar PR como ready, acompanhar CI/CD após merge em main, correlacionar run/job/artefato ao merge_sha, validar o artefato publicado, executar smoke comportamental em produção, versionar com tag anotada SemVer e GitHub Release em pt-BR, e registrar bloqueios sem alterar workflows ou proteções.
---

# Deploy do apps-website

Fonte de verdade operacional: `.github/workflows/ci.yaml`, `.github/workflows/cd.yaml`, `wrangler.jsonc`, `package.json` e `README.md`. Contexto de publicação e rollback: `memory/deploy.md`. Nada nesta skill substitui esses arquivos; se divergirem, os arquivos versionados vencem e a skill deve ser corrigida.

## 1. Gatilhos, alvos e dependências

| Workflow | Arquivo | Gatilho | Job (id / nome) | Quando roda de fato |
| --- | --- | --- | --- | --- |
| CI | `.github/workflows/ci.yaml` | `pull_request` em `[opened, synchronize, reopened, ready_for_review]`; `push` em `branches: [main]` | `test` / `Testes` | `if: github.event_name == 'push' \|\| github.event.pull_request.draft == false` — PR em draft não roda; virar ready (`ready_for_review`) dispara; `push` em `main` roda sempre |
| CD | `.github/workflows/cd.yaml` | `workflow_run` de `workflows: [CI]`, `types: [completed]`, `branches: [main]` | `deploy` / `Deploy` | `conclusion == 'success' && workflow_run.event == 'push'` — CI de PR (verde ou não) nunca dispara deploy |

Passos versionados do CI (`Testes`, `ubuntu-latest`, `permissions: contents: read`, `concurrency: ci-${{ github.ref }}` com cancelamento apenas em PR):

1. `actions/checkout@v4`
2. `pnpm/action-setup@v4` (`run_install: false`; versão vem de `packageManager` em `package.json`: `pnpm@12.29.0`)
3. `actions/setup-node@v4` (`node-version: 24`, `cache: pnpm`)
4. `pnpm install --frozen-lockfile`
5. `pnpm typecheck`
6. `pnpm lint`
7. `pnpm test`
8. `pnpm build`
9. `pnpm exec playwright install --with-deps chromium`
10. `pnpm test:e2e`

Passos versionados do CD (`Deploy`, `ubuntu-latest`, `environment: production`, `permissions: contents: read`, `concurrency: cd-production` com `cancel-in-progress: false`):

1. `actions/checkout@v4` com `ref: ${{ github.event.workflow_run.head_sha }}`
2. `pnpm/action-setup@v4` (`run_install: false`) + `actions/setup-node@v4` (`node-version: 24`, `cache: pnpm`)
3. `pnpm install --frozen-lockfile`
4. `pnpm build`
5. `pnpm run deploy` com `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` vindos de `secrets.*` apenas no `env` do passo

Alvo do deploy (`wrangler.jsonc`):

- Worker `apps-website`, assets-only (`assets.directory: "./dist"`), sem `main`/binding/`account_id`.
- `html_handling: "auto-trailing-slash"`; `not_found_handling: "single-page-application"` (URL direta devolve `index.html`; o 404 do site é estado React com `noindex`).
- Domínio: `routes: [{ "pattern": "apps.allanbatista.com.br", "custom_domain": true }]`; `workers_dev: false` e `preview_urls: false` — não existe URL `*.workers.dev` para validar.
- `public/_headers` é copiado para `dist/_headers` e define CSP própria, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e cache (`/assets/*` imutável por 1 ano, `/index.html` `max-age=0, must-revalidate`).

Dependências de execução:

- Secrets do repositório ou do environment `production`: `CLOUDFLARE_API_TOKEN` (permissão de Workers) e `CLOUDFLARE_ACCOUNT_ID`. Token também precisa de acesso à zona `allanbatista.com.br` para o domínio customizado.
- Environment `production` existente (com ou sem required reviewers). Se tiver required reviewers, o job `Deploy` fica aguardando aprovação manual — isso não é falha.
- Permissões: os dois workflows declaram apenas `contents: read`; não precisam de `write` (tags/releases são operação local com `gh`, não do workflow).
- Ferramentas locais: Node `>=24.15.0`, pnpm `12.29.0`, Docker (para `act`), `act` (validado em 0.2.89), `gh` autenticado (`gh auth status`, validado em 2.83.2), `curl`. Scripts reais: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm run deploy` (sempre com `run` explícito).

## 2. Gate local antes de marcar o PR como ready

Objetivo: reproduzir exatamente o job `Testes` sem publicar nada. Nunca rode `act` no `cd.yaml`: `workflow_run` não é emulado (`act workflow_run -W .github/workflows/cd.yaml` não lista jobs) e deploy local para produção é proibido (seção 6).

```bash
# 0. Docker precisa estar ativo
docker info >/dev/null && echo docker-ok

# 1. Conferir o que o act enxerga (deve listar test/Testes em ci.yaml e deploy/Deploy em cd.yaml)
act -l

# 2. Payload que satisfaz github.event.pull_request.draft == false
printf '%s' '{"pull_request":{"draft":false}}' > /tmp/act-pr-ready.json

# 3. Dry-run: valida filtro de job e sequência de passos sem executar
act pull_request -W .github/workflows/ci.yaml -j test -e /tmp/act-pr-ready.json -n

# 4. Execução real do job Testes (usa imagem catthehacker/ubuntu:act-latest)
act pull_request -W .github/workflows/ci.yaml -j test -e /tmp/act-pr-ready.json --rm
```

- `-W .github/workflows/ci.yaml -j test` garante que só o job de teste do CI roda; não existe job de deploy nesse workflow.
- Controle negativo: com `{"pull_request":{"draft":true}}` o `act` não executa nenhum job (mesmo comportamento do GitHub para PR draft). Se executar, o filtro do workflow foi alterado.
- Equivalente local sem container (gate do README), útil quando Docker não está disponível: `pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e`. O `test:e2e` usa `webServer` (`pnpm build && pnpm preview` em `http://localhost:4173`) quando `E2E_BASE_URL` não está definido.
- `pnpm exec playwright install --with-deps chromium` dentro do `act` baixa Chromium e dependências do sistema no container; é o passo mais lento e o mais sujeito a falha de rede.

Falha de infraestrutura x falha de código (classifique pelo passo que falhou e reproduza localmente):

| Passo que falhou | Infraestrutura (não alterar código) | Código (corrigir e repetir o gate) |
| --- | --- | --- |
| `Set up job` / docker pull | Docker parado, imagem indisponível, disco cheio | — |
| `actions/checkout@v4` | clone/refs do GitHub, `git clone` não-terminante do act | — |
| `pnpm/action-setup` / `setup-node` | download da action, cache `pnpm` corrompido, registro indisponível | — |
| `pnpm install --frozen-lockfile` | DNS/proxy/5xx do registro, timeout de rede | lockfile divergente de `package.json` (`ERR_PNPM_OUTDATED_LOCKFILE`) — regenere com `pnpm install` e commite `pnpm-lock.yaml` |
| `pnpm typecheck` | — | erro de TypeScript (`tsc -b`) |
| `pnpm lint` | — | erro/aviso do ESLint |
| `pnpm test` | worker do Vitest morto por OOM/timeout de máquina | asserção do Vitest falhando |
| `pnpm build` | disco cheio no container | erro de `tsc -b` ou do `vite build` |
| `pnpm exec playwright install --with-deps chromium` | download do Chromium/apt (403, timeout, espelho fora) | — |
| `pnpm test:e2e` | browser não instalado, porta 4173 ocupada, `webServer` timeout de 120 s | asserção Playwright/axe, seletor ou texto divergente |

Regra de decisão: se o mesmo comando passa localmente (`pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e`) e falha no `act` no mesmo passo com erro de rede, download, container ou recurso, é infraestrutura; registre e repita. Se falha localmente também, é código: corrija antes de pedir review.

## 3. Deploy somente via CD após merge em main

Fluxo obrigatório: PR ready → CI verde → merge em `main` → CI de `push` em `main` verde → CD `workflow_run` → deploy em `production`. Não existe outra via autorizada.

Correlacionar run/job/artefato ao `merge_sha`:

```bash
# merge_sha = commit em main gerado pelo merge (merge commit ou squash)
git fetch origin main && MERGE_SHA=$(git rev-parse origin/main) && echo "$MERGE_SHA"

# CI do push em main
gh run list --workflow=CI --branch main --limit 5
gh run view <CI_RUN_ID> --json headSha,event,conclusion,status,url
#   event deve ser "push", headSha deve ser $MERGE_SHA, conclusion "success"

# CD disparado por esse CI
gh run list --workflow=CD --limit 5
gh run view <CD_RUN_ID> --json headSha,event,conclusion,status,url,workflowName
#   headSha (workflow_run.head_sha) == $MERGE_SHA; checkout do job Deploy usa esse sha
gh run view <CD_RUN_ID> --log | tail -60   # saída do wrangler: Worker apps-website + domínio
```

Critérios de correlação (todos verdadeiros):

1. `git rev-parse origin/main` == CI `headSha` == CD `headSha` == sha que a tag receberá.
2. CI do `push` tem `event: push`, `conclusion: success`, job `Testes` verde nos 10 passos.
3. CD tem `event: workflow_run`, job `Deploy` concluído; se ficou em `waiting`, é aprovação pendente do environment `production`.
4. Log do `Deploy` mostra `pnpm run deploy` publicando `dist/` no Worker `apps-website` e o domínio `apps.allanbatista.com.br`.

Identificar o artefato implantado (nome do asset hasheado servido x build limpo do mesmo `merge_sha`):

```bash
# 1. Assets referenciados pelo HTML servido em produção
curl -sS https://apps.allanbatista.com.br/ | grep -oE '/assets/index-[A-Za-z0-9_-]+\.(js|css)' | sort -u

# 2. Build limpo do mesmo merge_sha, em worktree temporária
git worktree add /tmp/verify-$MERGE_SHA $MERGE_SHA
(cd /tmp/verify-$MERGE_SHA && pnpm install --frozen-lockfile && pnpm build \
  && grep -oE '/assets/index-[A-Za-z0-9_-]+\.(js|css)' dist/index.html | sort -u \
  && sha256sum dist/assets/index-*.js dist/assets/index-*.css)

# 3. Hash do asset efetivamente servido (--compressed para comparar o conteúdo descompactado)
curl -sS --compressed https://apps.allanbatista.com.br/assets/index-<hash>.js | sha256sum
curl -sS --compressed https://apps.allanbatista.com.br/assets/index-<hash>.css | sha256sum

# 4. Limpeza
git worktree remove /tmp/verify-$MERGE_SHA
```

Aprovado quando o conjunto de `/assets/index-*.js` e `/assets/index-*.css` em produção é idêntico ao do build limpo do `merge_sha` e os `sha256` coincidem. Divergência = artefato não corresponde ao merge (deploy de outro commit, cache do CDN ou CD não concluiu): pare, registre BLOCKED e não versione.

## 4. Smoke comportamental em produção

Sempre contra `https://apps.allanbatista.com.br` (não existe `workers_dev`). Registre esperado x observado.

### 4.1 HTTP, rotas, robots, sitemap e OG

```bash
BASE=https://apps.allanbatista.com.br
for path in / /mata-barata /mata-barata/politica-de-privacidade /mata-barata/termos-de-uso \
  /melodia-do-sorriso /melodia-do-sorriso/politica-de-privacidade /melodia-do-sorriso/termos-de-uso \
  /para-de-me-ligar /para-de-me-ligar/politica-de-privacidade /para-de-me-ligar/termos-de-uso \
  /nao-existe; do
  curl -sS -o /dev/null -w "%{http_code} $BASE$path\n" "$BASE$path"
done
# esperado: 200 em todas (fallback SPA em /nao-existe; o estado 404 é no cliente)

curl -sS -o /dev/null -w "robots %{http_code} %{content_type}\n" $BASE/robots.txt
curl -sS $BASE/robots.txt            # esperado: "Allow: /" e "Sitemap: https://apps.allanbatista.com.br/sitemap.xml"
curl -sS $BASE/sitemap.xml           # esperado: 10 <loc> (home, 3 apps, 2 políticas/termos por app)
# metatags OG/Twitter da home: o index.html tem tags multilinha, normalize antes do grep
curl -sS $BASE/ | tr '\n' ' ' | grep -oE '<meta[^>]+(property|name)="(og|twitter):[^"]+"[^>]*>' | sed -E 's/ +/ /g' | sort -u
# esperado: og:title, og:description, og:image (https://apps.allanbatista.com.br/og/home.png), og:url, twitter:card
# nas rotas /{slug}, /{slug}/politica-de-privacidade e /{slug}/termos-de-uso, title/description/canonical/robots e og:* são aplicados no cliente por useDocumentMeta — valide no navegador headless (4.2), não no curl do HTML
curl -sS -o /dev/null -w "og/home.png %{http_code} %{content_type} %{size_download}\n" $BASE/og/home.png
curl -sS -o /dev/null -w "og/para %{http_code} %{content_type} %{size_download}\n" $BASE/og/para-de-me-ligar.png
curl -sSI $BASE/ | grep -iE 'content-security-policy|x-content-type-options|x-frame-options|referrer-policy|permissions-policy'
curl -sS $BASE/ | grep -c cloudflareinsights   # esperado: 0
```

### 4.2 Navegador headless descartável (sem perfil persistente)

Use `chromium.launch()` do `@playwright/test` já instalado (contexto anônimo, fechado ao final; jamais `--user-data-dir` ou perfil do usuário). Se o Chromium não estiver baixado: `pnpm exec playwright install chromium`.

```bash
cd <repo> && pnpm exec node --input-type=module <<'EOF'
import { chromium } from '@playwright/test';

const BASE = 'https://apps.allanbatista.com.br';
const browser = await chromium.launch();
const context = await browser.newContext({ locale: 'pt-BR', viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const out = [];

// Home: hero e catálogo agrupado
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
out.push(['home h1', await page.getByRole('heading', { level: 1 }).innerText()]);        // esperado: "Apps"
out.push(['home cards', await page.locator('a[href^="/"] h3, a[href^="/"] h2').count()]); // esperado: >= 3 apps
out.push(['home grupos', await page.locator('section[id="jogos"], section[id="utilitarios"]').count()]);

// Página de app: hero, CTA de teste Play Store e galeria
await page.goto(`${BASE}/para-de-me-ligar`, { waitUntil: 'networkidle' });
out.push(['app h1', await page.getByRole('heading', { level: 1 }).innerText()]);        // esperado: "Para de me Ligar!"
out.push(['app title', await page.title()]);                                           // esperado: "Para de me Ligar! — Apps"
out.push(['app canonical', await page.locator('link[rel="canonical"]').getAttribute('href')]); // esperado: https://apps.allanbatista.com.br/para-de-me-ligar
out.push(['app og:image', await page.locator('meta[property="og:image"]').getAttribute('content')]); // esperado: https://apps.allanbatista.com.br/og/para-de-me-ligar.png
const cta = page.getByRole('link', { name: 'Participar do teste' });
out.push(['cta count', await cta.count()]);                                            // esperado: 1
out.push(['cta href', await cta.getAttribute('href')]);                                // esperado: https://play.google.com/apps/testing/br.com.allanbatista.parademeligar
out.push(['galeria titulo', await page.getByRole('heading', { name: 'Capturas de tela' }).count()]);
out.push(['galeria imgs', await page.locator('section[aria-labelledby="capturas"] img').count()]); // esperado: >= 1
out.push(['badges', await page.locator('main, body').getByText('Em fase de teste na Google Play').count()]);

for (const [k, v] of out) console.log(`${k}: ${JSON.stringify(v)}`);
await browser.close();
EOF
```

Links de teste da Play Store por app (derivados de `pacote` em `src/data/apps.ts`, via `playTestUrl` em `src/lib/links.ts`):

| App | Rota | CTA `Participar do teste` |
| --- | --- | --- |
| Mata Barata | `/mata-barata` | `https://play.google.com/apps/testing/br.com.allanbatista.matabarata` |
| Melodia do Sorriso | `/melodia-do-sorriso` | `https://play.google.com/apps/testing/br.com.allanbatista.melodiadosorriso` |
| Para de me Ligar! | `/para-de-me-ligar` | `https://play.google.com/apps/testing/br.com.allanbatista.parademeligar` |

Faça o mesmo bloco para `/mata-barata` e `/melodia-do-sorriso` (troque a URL e o h1 esperado). A suíte E2E versionada pode ser apontada para produção como verificação complementar: `E2E_BASE_URL=https://apps.allanbatista.com.br pnpm test:e2e`.

Registro esperado x observado (obrigatório no relatório do deploy):

| Verificação | Esperado | Observado | Evidência |
| --- | --- | --- | --- |
| HTTP rotas (11 URLs) | 200 em todas | `<colar>` | saída do loop `curl` |
| `/nao-existe` | 200 + estado 404 do site ("Página não encontrada") | `<colar>` | HTML/h1 |
| `robots.txt` / `sitemap.xml` | `Allow: /` + `Sitemap:` / 10 `<loc>` | `<colar>` | corpo |
| OG/Twitter | home: `og:title`, `og:description`, `og:image` (`/og/home.png`) no HTML servido; rotas de app: title, canonical e `og:image` (`/og/<slug>.png`) no DOM após hidratação | `<colar>` | `curl` do HTML + script 4.2 |
| CSP/headers | CSP self-hosted, sem `cloudflareinsights` | `<colar>` | `curl -I` |
| Home headless | h1 "Apps", grupos Jogos e Utilitários | `<colar>` | script 4.2 |
| App headless | hero + CTA `Participar do teste` -> `play.google.com/apps/testing/<pacote>` + galeria "Capturas de tela" | `<colar>` | script 4.2 |
| Asset hasheado | `/assets/index-*.js` e `.css` iguais ao build do `merge_sha` | `<colar>` | seção 3 |

Sem preencher esperado x observado, o deploy não é considerado concluído.

## 5. Versionamento

SemVer com prefixo `v` e tag anotada no `merge_sha` já publicado e validado. Na ausência de convenção prévia versionada no repositório, a regra padrão é **incrementar PATCH a cada merge** (`v1.0.0` → `v1.0.1`): todo merge publicado e validado recebe a próxima PATCH, independentemente do tipo de mudança (texto, estilo, acessibilidade, bug, capturas, SEO, metadados, rotas novas ou app novo).

- MINOR (`vX.Y+1.0`) e MAJOR (`vX+1.0.0`) só com **decisão explícita registrada** (ex.: app novo ou quebra de contrato de URL, como mudança de slug/rota pública ou remoção de app) na descrição da tag e nas notas da release.

Estado conhecido: `v1.0.0` já existe e aponta para `7a816ec` (verifique com `git rev-parse v1.0.0^{commit}`). Tags existentes nunca são movidas, renomeadas, apagadas ou re-apontadas (`git tag -f`, `git push --force --tags` são proibidos). Se a versão já existe, escolha a próxima.

```bash
# Pré-condições: seção 3 (correlação + artefato) e seção 4 (smoke) aprovadas
git fetch origin main --tags
git rev-parse v1.0.0^{commit}     # conferir tag anterior
git tag -l 'v*'                   # lista ordenada; escolher a próxima versão

# Tag anotada exatamente no merge_sha (nunca em sha diferente)
git tag -a v1.0.1 -m "v1.0.1: <resumo em pt-BR>" $MERGE_SHA
git show --no-patch v1.0.1       # conferir tagger e commit

git push origin v1.0.1           # sem --force
```

GitHub Release obrigatória com notas em pt-BR (nunca rascunho pendurado; publique ao criar):

```bash
cat > /tmp/notes-v1.0.1.md <<'EOF'
## O que mudou
- <mudança 1 em pt-BR>

## Rotas e conteúdo
- <rotas adicionadas/alteradas ou "sem alteração de rotas">

## Deploy
- Commit merge_sha: <sha>
- CI: <URL do run> (Testes verde)
- CD: <URL do run> (Deploy em production)
- Artefato: /assets/index-<hash>.js e /assets/index-<hash>.css conferidos contra o build do commit

## Verificação em produção
- HTTP 200 nas 11 URLs (incluindo /nao-existe com estado 404 do site)
- robots.txt, sitemap.xml, OG e CSP conferidos
- Smoke headless: home e páginas de app (hero, CTA "Participar do teste" e galeria)
- E2E contra produção: `E2E_BASE_URL=https://apps.allanbatista.com.br pnpm test:e2e`
EOF

gh release create v1.0.1 --verify-tag --title "v1.0.1 — <título em pt-BR>" --notes-file /tmp/notes-v1.0.1.md
gh release view v1.0.1
```

A release só é criada depois de: tag anotada no `merge_sha`, CD verde em `production`, artefato conferido e smoke registrado. Sempre use `--verify-tag` para garantir que a release aponta para tag já publicada.

## 6. Limites, bloqueios e registro BLOCKED

Proibido:

- Alterar `.github/workflows/*.yaml`, `wrangler.jsonc`, `package.json`, proteções de branch, environment `production`, required reviewers ou secrets para destravar o deploy.
- Rodar `wrangler deploy` ou `pnpm run deploy` manualmente para produção como caminho de entrega. O deploy é exclusivamente via CD após merge em `main`; o procedimento manual de emergência de `memory/deploy.md` está fora do escopo desta skill.
- Usar perfil persistente do navegador (`--user-data-dir`, perfil do Chrome, `storageState` salvo, cookies de sessão). Apenas contexto anônimo descartável criado e fechado na mesma execução.
- Vazar secrets: nunca `echo $CLOUDFLARE_API_TOKEN`, `env | grep CLOUDFLARE`, nunca colar tokens em logs, relatórios, PR, issue, commit ou artefato; nunca criar `.env` ou `.dev.vars` (estão no `.gitignore` e não devem ser versionados nem criados para publicar).
- Fazer force push, mover tags, reescrever histórico da `main` ou publicar tag em sha diferente do `merge_sha`.
- Editar `dist/` manualmente ou reaproveitar `dist/` antigo no lugar do build limpo do `merge_sha`.

Bloqueios comuns e detecção:

| Bloqueio | Como identificar | Ação |
| --- | --- | --- |
| Secrets ausentes | job `Deploy` falha em `pnpm run deploy` com auth/`10000`/`Authentication error`/`account not found`; `gh secret list` e `gh secret list --env production` não mostram ambos os nomes | não commitar credencial; registrar BLOCKED pedindo configuração de `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no repo ou environment `production` |
| Environment protection | job `Deploy` em `waiting`/`queued` com "Review pending" (required reviewers) | aguardar aprovação humana; se não houver reviewer disponível, registrar BLOCKED |
| Deploy skipped | CD existe mas job `Deploy` aparece `skipped`: `conclusion != 'success'` no CI, `workflow_run.event` é `pull_request` (não `push`) ou branch fora de `main` | corrigir a causa no fluxo (CI verde em `push` na `main`); não editar o workflow |
| CD não dispara | nenhum run de `CD` após push em `main`: `gh run list --workflow=CD --limit 5` vazio ou CI ainda em `in_progress` | aguardar CI do `push`; se CI falhou, voltar à seção 2 |
| CI de PR skipped | job `Testes` não aparece em PR draft | é o comportamento esperado (`draft == false`); marcar o PR como ready |
| Concorrência | CD em `queued` com `cd-production` ocupado; CI de PR cancelado por novo push (`cancel-in-progress` em PR) | esperar o run anterior; não é falha |
| Artefato divergente | asset hasheado servido != build limpo do `merge_sha` | não versionar; registrar BLOCKED com os hashes observados e comparados |
| Domínio/DNS/cert | `curl` falha em TLS/DNS ou devolve 522/523 | aguardar propagação e repetir; não criar DNS manualmente; se persistir, BLOCKED |
| Docker/act indisponível | `docker info` falha ou pull da imagem falha | usar o gate local equivalente do README e registrar a limitação |

Registro de bloqueio (formato BLOCKED, sem nenhum valor secreto):

```text
status: BLOCKED
etapa: <gate local | CI PR | CI push main | CD | correlação/artefato | smoke prod | versionamento>
merge_sha: <sha ou "n/a">
runs: CI=<id/url> CD=<id/url>
bloqueio: <descrição objetiva em pt-BR>
evidência: <passo que falhou, mensagem sem segredo, saída de curl/gh/act>
esperado: <o que deveria acontecer>
observado: <o que aconteceu>
ação necessária: <quem/o que precisa ser feito>
tentativas: <o que já foi repetido>
```

Enquanto houver bloqueio: não criar tag, não criar release, não alterar workflows e não publicar manualmente.
