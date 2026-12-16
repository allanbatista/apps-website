# apps-website

Portal público **apps.allanbatista.com.br**: hotsite estático com o catálogo de apps de Allan Batista, uma página própria por app e as páginas de política de privacidade e termos de uso de cada app.

## Objetivo

- Listar todos os apps em `/` (o portal se chama **Apps** e é genérico para apps de qualquer segmento).
- Abrir em `/{slug}` a página do app com nome, segmento, plataforma, faixa etária (somente quando o app tiver), descrição, recursos, links para políticas e imagem de identidade.
- Publicar `/{slug}/politica-de-privacidade` e `/{slug}/termos-de-uso` em rotas próprias por app, acessíveis por URL direta.
- Ser um site estático sem backend, sem login, sem formulários e sem requisições a terceiros (fontes self-hosted, sem analytics).

Apps atuais (fonte única de fatos em `src/data/apps.ts`):

| App | Slug | Segmento | Faixa etária | Plataforma |
| --- | --- | --- | --- | --- |
| Mata Barata | `mata-barata` | Jogo arcade | 6 a 12 anos | Android |
| Melodia do Sorriso | `melodia-do-sorriso` | Jogo infantil | 2 a 5 anos | Android |

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `/` | Home com os cartões dos apps |
| `/{slug}` | Página do app (`mata-barata`, `melodia-do-sorriso`) |
| `/{slug}/politica-de-privacidade` | Política de privacidade do app |
| `/{slug}/termos-de-uso` | Termos de uso do app |
| qualquer outra rota | Estado 404 do site (`noindex`) com link para `/` |

A URL é canonicalizada na carga (`/Mata-Barata/` → `/mata-barata`) e o preview/servidor estático usa fallback SPA para servir `index.html` em URLs diretas.

## Stack

- Vite 8 + React 19 + TypeScript 5.9 + Tailwind CSS 4 + shadcn/ui (`src/components/ui/`).
- React Router 8 (SPA estática; ver `src/App.tsx`).
- Fontes variáveis self-hosted via `@fontsource-variable/plus-jakarta-sans` e `@fontsource-variable/inter`.
- Vitest + Testing Library para testes unitários; Playwright 1.62.1 + `@axe-core/playwright` (local, sem CDN) para E2E.
- Hospedagem em Cloudflare Workers com assets estáticos via `wrangler.jsonc` (Worker `apps-website`, domínio `apps.allanbatista.com.br`).

## Comandos

Todos os comandos abaixo correspondem a scripts de `package.json`. Requisitos: Node `>=24.15.0` (validado em v24.22.1) e pnpm 12.29.0.

| Comando | Script em `package.json` | O que faz |
| --- | --- | --- |
| `pnpm dev` | `dev` | Inicia o servidor de desenvolvimento Vite |
| `pnpm build` | `build` | Roda `tsc -b` e gera `dist/` com `vite build` |
| `pnpm preview` | `preview` | Serve `dist/` em `http://localhost:4173` com `--strictPort` |
| `pnpm lint` | `lint` | Executa ESLint em todo o repositório |
| `pnpm typecheck` | `typecheck` | Executa `tsc -b` sem emitir arquivos |
| `pnpm test` | `test` | Executa a suíte unitária (`vitest run`) |
| `pnpm test:e2e` | `test:e2e` | Executa a suíte Playwright contra o preview em `http://localhost:4173` |
| `pnpm run deploy` | `deploy` | Publica `dist/` no Cloudflare via `wrangler deploy` |

> Use sempre `pnpm run deploy`, com `run` explícito (sem o atalho embutido do pnpm para workspaces).

### CI/CD

- `.github/workflows/ci.yaml` (CI): roda `typecheck`, `lint`, `test`, `build` e `test:e2e` em PRs não-draft (`ready_for_review`) e em push na `main`.
- `.github/workflows/cd.yaml` (CD): após CI concluído com sucesso em `main`, refaz `build` do commit testado e executa `pnpm run deploy` com os secrets `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.

### Credenciais de deploy

O deploy lê as credenciais apenas de variáveis de ambiente da execução:

- `CLOUDFLARE_API_TOKEN` (permissão de Workers)
- `CLOUDFLARE_ACCOUNT_ID`

Nenhuma credencial é armazenada no repositório. Arquivos `.env` e `.dev.vars` são ignorados pelo `.gitignore` e não devem ser versionados.

### Gate completo

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e
```

O `pnpm test:e2e` usa o `webServer` de `playwright.config.ts` (`pnpm build && pnpm preview`) quando não há servidor em `http://localhost:4173`; para apontar para outro ambiente, defina `E2E_BASE_URL`.

## Estrutura

```text
index.html                  HTML base com título/descrição literais da home
public/
  _headers                  CSP e headers de segurança do domínio publicado
  favicon.svg               Favicon do portal
  apps/*.png                Ícones/imagens reais dos apps (Mata Barata e Melodia do Sorriso)
src/
  main.tsx                  Importa fontes/CSS, canonicaliza a URL e monta o app
  App.tsx                   AppRoutes (testável com MemoryRouter) e App (BrowserRouter)
  index.css                 Tokens de design, acentos por app e utilitários
  data/
    site.ts                 Nome do portal, domínio, e-mail e URL pessoal
    apps.ts                 Catálogo tipado de apps (fonte única de fatos)
    policies/               Políticas de privacidade e template de termos por app
  lib/
    paths.ts                Rotas, normalização de slug e canonicalização de pathname
    catalog.ts              Consulta ao catálogo (findApp, appSlugs)
    meta.ts                 Títulos/descrições normativos por rota
    accents.ts              Tokens de destaque (verde/coral) por app
  hooks/useDocumentMeta.ts  Aplica title, description e robots por rota
  components/
    layout/                 SiteLayout, SiteHeader, SiteFooter, SkipLink
    app/                    AppCard, AppTile, SectionHeading, PolicyLayout, PolicyDocumentView
    ui/                     Componentes shadcn/ui (button, card, badge, separator, accordion, breadcrumb)
  pages/                    HomePage, AppPage, PrivacyPolicyPage, TermsOfUsePage, NotFoundPage
  test/                     Setup do Vitest e testes de configuração do projeto
e2e/                        rotas, conteúdo, acessibilidade, rede e responsivo (Playwright + axe)
memory/                     Documentação operacional do repositório
wrangler.jsonc              Configuração assets-only do Worker apps-website
```

## Design e acessibilidade

- Tokens de cor, tipografia, raios e foco em `src/index.css`; cada app tem destaque próprio (`data-destaque="verde"` para Mata Barata; `data-destaque="coral"` com acento alternativo menta para Melodia do Sorriso).
- Layout responsivo de 360 px a 1440 px sem rolagem horizontal, alvos de toque com pelo menos 44×44 px, foco visível (`outline` 2 px `#fff` com offset 2 px), `prefers-reduced-motion` respeitado.
- Landmarks semânticos, um único `h1` por página, skip link "Pular para o conteúdo" como primeiro foco, textos alternativos descritivos nas imagens dos apps.
- Sem CDN, sem analytics e sem chamadas externas; `public/_headers` define CSP própria e headers de segurança.

## Documentação operacional

- `memory/README.md` — índice e convenções.
- `memory/portal.md` — arquitetura do portal, rotas, metadados e layout.
- `memory/catalogo-de-apps.md` — como adicionar ou editar um app.
- `memory/politicas.md` — políticas de privacidade e termos de uso.
- `memory/deploy.md` — hospedagem, publicação e rollback.
