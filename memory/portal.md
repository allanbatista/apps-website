# Portal `apps.allanbatista.com.br`

## Visão geral

Hotsite estático em português do Brasil para os apps de Allan Batista. O nome do portal é **Apps** (`SITE.nome` em `src/data/site.ts`), o domínio é `apps.allanbatista.com.br` e o contato é `allan.souza.batista.1991@gmail.com`. O site não tem backend, login, formulários ou chamadas a terceiros.

Stack: Vite 8, React 19, TypeScript 5.9, Tailwind CSS 4, shadcn/ui (`src/components/ui/`), React Router 8, fontes variáveis self-hosted (Plus Jakarta Sans para display e Inter para texto).

## Rotas

Definidas em `src/App.tsx` (`AppRoutes`, exportado separado de `App` para testes com `MemoryRouter`):

| Rota | Página | Meta |
| --- | --- | --- |
| `/` | `HomePage` | `META.home` |
| `/:slug` | `AppPage` | `META.app(app)`; slug desconhecido → `NotFoundPage` |
| `/:slug/politica-de-privacidade` | `PrivacyPolicyPage` | `META.privacidade(app)` |
| `/:slug/termos-de-uso` | `TermsOfUsePage` | `META.termos(app)` |
| `*` | `NotFoundPage` | `META.naoEncontrada` com `robots: noindex` |

- `src/main.tsx` canonicaliza `pathname` (minúsculas, sem barra final, sem barras duplicadas) com `history.replaceState` antes de renderizar.
- `src/lib/paths.ts` concentra `appPath`, `privacyPath`, `termsPath`, `normalizeSlug` e `canonicalizePathname`.
- O preview (`vite preview --port 4173 --strictPort`) e o Worker (`not_found_handling: "single-page-application"`) servem `index.html` em qualquer rota para o roteador do cliente resolver.

## Metadados

`src/lib/meta.ts` é a tabela normativa de títulos, descrições, `path`, imagem OG e tipo por rota; `src/hooks/useDocumentMeta.ts` aplica `document.title`, `meta[name=description]`, `robots` (só no 404), `link[rel=canonical]`, Open Graph e Twitter Card a cada rota. `public/robots.txt`, `public/sitemap.xml` e `public/og/*.png` (1200×630) completam o SEO estático. `index.html` repete os literais da home e `src/test/meta.test.ts` + `src/test/config.test.ts` garantem a paridade. Só o 404 usa `noindex`.

## Estrutura e layout

- `SiteLayout`: skip link → `ScrollManager` (rola até o hash ou topo em cada navegação) → `SiteHeader` (sticky, 64 px mobile / 72 px desktop, marca "Apps" → `/` e navegação principal Jogos/Utilitários/Contato) → `<main id="conteudo" tabIndex={-1}>` → `SiteFooter` (contato com `id="contato-footer"`).
- `SiteFooter`: 11 âncoras — 3 apps, 6 políticas, `mailto:` de contato e `https://allanbatista.com.br` (com `rel="noopener noreferrer"`) — e `aria-current="page"` na rota atual.
- `HomePage`: hero com H1 "Apps", proposta de valor, glows por app e CTAs para `#jogos`/`#utilitarios`; seções por grupo de `grupos` com `id` próprio, `SectionHeading` (`h2`), `Reveal` por cartão (só `transform`, respeitando `prefers-reduced-motion`) e `AppCard`; grupo com um único app usa cartão horizontal (`wide`).
- `AppPage`: breadcrumb, `AppTile` com imagem real, badges do registro (`segmento`, `plataforma`, `faixaEtaria` só quando existir), descrição, linha "Versão X · Em fase de teste na Google Play", CTA primário "Participar do teste" (`https://play.google.com/apps/testing/<pacote>`), CTAs para política e termos, galeria "Capturas de tela" (`ScreenshotGallery`, scroller com snap e setas), `h2` "Recursos" com a lista verbatim de `recursos[]` e link de volta para `/`.
- `PolicyLayout` + `PolicyDocumentView`: breadcrumb, H1, lockup do app (decorativo via CSS), linha de versão, sumário lateral (`nav aria-label="Nesta página"`, ≥1024 px) ou acordeão "Nesta página" (<1024 px), seções estruturadas e cartão cruzado política ↔ termos.
- `NotFoundPage`: numeral "404" decorativo (`aria-hidden`), H1 "Página não encontrada", link "Ir para o início" → `/`.

## Identidade visual

Tokens em `src/index.css`: fundo `#0b0f14`, superfícies `#121821`/`#18202b`, linhas `#26313d`/`#6b7d8f`, textos `#f2f6f4`/`#c6d0d6`/`#93a1ad`, foco `#ffffff` e tinta `#0b0f14`. Acentos por app via `data-destaque`:

- `verde` (Mata Barata): `--accent: #83c32f`, hover `#9bd13a`.
- `coral` (Melodia do Sorriso): `--accent: #e85d4a`, hover `#ff7c68`, alternativo menta `#0e9f90`.
- `roxo` (Para de me Ligar!): `--accent: #a78bfa`, hover `#c4b5fd`.

`src/lib/accents.ts` espelha esses tokens para componentes/lógica. `prefers-reduced-motion` desliga animações e transformações.

## Acessibilidade e responsividade

- Um único `h1` por página, landmarks `banner`/`main#conteudo`/`contentinfo`, `nav` rotulados, `aria-current` em trilha e rodapé.
- Foco visível global `outline: 2px solid #fff` com offset de 2 px; alvos interativos com pelo menos 44×44 px (inclusive breadcrumb e links do sumário).
- Skip link "Pular para o conteúdo" é o primeiro focável e move o foco para `main#conteudo`.
- Imagens dos apps têm `alt` descritivo (`altImagem`); elementos decorativos usam `aria-hidden="true"`.
- Sem overflow horizontal de 360 px a 1440 px; breakpoints estruturais em `lg` (1024 px) para sumário lateral e grid de 2 colunas.

## Testes

- Unitários (Vitest + Testing Library): `src/lib/{paths,catalog,meta}.test.ts`, `src/data/policies/policies.test.ts`, `src/components/app/AppCard.test.tsx`, `src/components/AppRoutes.test.tsx`, `src/test/config.test.ts`.
- E2E (Playwright 1.62.1 + `@axe-core/playwright` local): `e2e/routes.spec.ts`, `e2e/content.spec.ts`, `e2e/a11y.spec.ts`, `e2e/network.spec.ts`, `e2e/responsive.spec.ts`. O `playwright.config.ts` sobe `pnpm build && pnpm preview` e usa `baseURL` `http://localhost:4173` (ou `E2E_BASE_URL`).
- Artefatos de captura/relatórios do E2E são gravados em `test-results/evidence/` (ou em `EVIDENCE_DIR`, quando definido), fora do build de produção.
- `public/_headers` define CSP própria (`default-src 'self'`, sem `cloudflareinsights`), `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e cache para assets/HTML.
