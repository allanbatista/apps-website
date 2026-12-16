# Catálogo de apps

Fonte única de fatos: `src/data/apps.ts` (`apps: readonly App[]`, em ordem fixa). Nenhum componente, página, política ou documento deve duplicar dados de um app por conta própria — tudo deriva do registro do catálogo e de `SITE` (`src/data/site.ts`).

## Apps atuais

| Ordem | Slug | Nome | Segmento | Faixa etária | Plataforma | Destaque | Ícone |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | `mata-barata` | Mata Barata | Jogo arcade | 6 a 12 anos | Android | `verde` | `/apps/mata-barata.png` |
| 1 | `melodia-do-sorriso` | Melodia do Sorriso | Jogo infantil | 2 a 5 anos | Android | `coral` | `/apps/melodia-do-sorriso.png` |

Fatos verificados dos apps atuais: ambos são jogos para Android que funcionam offline; Mata Barata é arcade em pixel art com multi-toque, pontuação, moedas, skins, upgrades e mundos Cozinha, Banheiro, Quarto, Porão e Quintal/Rua; Melodia do Sorriso é jogo de escovação com dez bichinhos, campanha de 10 fases, 19 etapas e 30 alvos, toques de um dedo, áreas generosas e ajuda adaptativa. Os repositórios dos dois apps são privados, então `repositorio` fica ausente e nenhum link de GitHub é exibido.

## Campos do registro (`App`)

- Obrigatórios: `slug`, `nome`, `resumo`, `segmento`, `descricao`, `recursos` (lista com pelo menos 3 itens), `plataforma`, `icone`, `altImagem`, `destaque`.
- Opcionais: `faixaEtaria` (string; omitir quando o app não tiver classificação etária) e `repositorio` (somente para repositório público).
- `segmento` e `plataforma` são texto livre para o catálogo ser genérico (não presuma que todo app é jogo, infantil ou offline).
- `destaque` é um token de acento (`verde` | `coral`); os cartões e páginas usam `data-destaque` para aplicar o token.

## Como adicionar um app novo

1. **Registro**: em `src/data/apps.ts`, adicione o novo slug à união `AppSlug`, crie o registro em `apps` na ordem desejada e confira que `resumo`, `descricao`, `recursos`, `segmento`, `plataforma` e `altImagem` têm lastro em fatos verificados do app. Não inclua números, avaliações, depoimentos ou promessas sem fonte; nunca aponte para loja, download ou repositório privado.
2. **Assets**: coloque o ícone real em `public/apps/{slug}.png` e referencie `/apps/{slug}.png` em `icone`. Escreva `altImagem` descritiva (o que aparece na imagem). Não use placeholder genérico.
3. **Acento**: se o app precisar de um token novo, estenda `DestaqueToken` em `src/data/apps.ts`, registre o token em `src/lib/accents.ts` (`ACCENTS`) e defina `[data-destaque="<token>"]` em `src/index.css` com `--accent`, `--accent-hover`, `--accent-alt`, `--accent-alt-hover` e `--accent-tint` conforme o padrão. Tokens existentes (`verde`, `coral`) já podem ser reutilizados.
4. **Política de privacidade**: crie `src/data/policies/{slug}.ts` exportando um `PolicyDocument` com as 7 seções padrão e registre em `privacyPolicies` (`src/data/policies/index.ts`, tipado como `Record<AppSlug, PolicyDocument>`). Veja `memory/politicas.md`.
5. **Metadados**: em `src/lib/meta.ts`, adicione as descrições do app em `appDescriptions`, `privacyDescriptions` e `termsDescriptions` (`Record<AppSlug, string>`, 50–160 caracteres). Os títulos são derivados de `app.nome`; o 404 permanece único. Em `src/lib/meta.ts` os literais da home citam os apps atuais — revise `META.home.description` e `index.html` se o catálogo mudar.
6. **Rotas e páginas**: `src/pages/AppPage.tsx`, `PrivacyPolicyPage.tsx` e `TermsOfUsePage.tsx` resolvem `:slug` via `findApp(normalizeSlug(...))`; as rotas em `src/App.tsx` são dinâmicas (`/:slug`, `/:slug/politica-de-privacidade`, `/:slug/termos-de-uso`), então não precisam de edição. Rodapé e home iteram `apps`.
7. **Termos de uso**: `createTermsDocument(app)` em `src/data/policies/terms.ts` gera os termos automaticamente. Ele afirma que o app é gratuito, funciona offline e não tem anúncios nem compras — só use o template se esses fatos forem verdadeiros para o novo app; caso contrário, adapte o documento.
8. **Testes e invariações**: rode `pnpm test` e `pnpm test:e2e`. Testes com listas normativas dos apps atuais (`src/lib/meta.test.ts`, `src/lib/catalog.test.ts`, `src/data/policies/policies.test.ts`, `e2e/content.spec.ts`) precisam ser atualizados junto com o catálogo; `e2e/helpers.ts` já deriva rotas, títulos e descrições de `apps` + `META`, então rotas, axe, rede e responsivo cobrem o app novo automaticamente.

## Regras que o catálogo não pode violar

- Sem `play.google.com`, botões "Baixar"/"Download"/"Instalar", preços, contadores, avaliações, depoimentos ou promessas de anúncios/compras.
- Sem links de repositório privado: `repositorio` só existe quando o repositório for público; a página só renderiza o link quando o campo está preenchido.
- `recursos` aparece verbatim na página do app; mantenha a mesma redação usada nos testes.
- Nada de rótulo de jogo, infantil ou offline fora do lastro verificado do app.
