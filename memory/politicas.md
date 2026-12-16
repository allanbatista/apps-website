# Políticas de privacidade e termos de uso

Fonte única dos documentos: `src/data/policies/`. O acesso é sempre por `getPolicy(app, id)` (`src/data/policies/index.ts`), com `id` `'politica-de-privacidade'` ou `'termos-de-uso'`.

## Estrutura dos dados

- `types.ts`: `PolicyDocument` (`id`, `titulo`, `versao?`, `data`, `idioma`, `sections`) e `PolicySection` (`id`, `heading`, `blocks`).
- `PolicyBlock` é uma união: `paragraph` (`text`), `list` (`items`) ou `link` (`label`, `to`). Links internos começam com `/`; externos podem ser `mailto:`.
- `mata-barata.ts`, `melodia-do-sorriso.ts` e `para-de-me-ligar.ts` contêm as políticas de privacidade publicadas de cada app, mantidas fiéis ao texto publicado. `terms.ts` gera os termos de uso por app a partir de `createTermsDocument(app)`.
- `privacyPolicies` é tipado como `Record<AppSlug, PolicyDocument>`; todo app do catálogo precisa de uma entrada.

## Política de privacidade

- 7 seções, nesta ordem, com estes `id`s e títulos: `resumo` ("Resumo"), `dados-coletados` ("Dados coletados"), `dados-armazenados-no-aparelho` ("Dados armazenados no aparelho"), `criancas` ("Crianças"), `permissoes-e-anuncios` ("Permissões e anúncios"), `alteracoes-nesta-politica` ("Alterações nesta política") e `contato` ("Contato").
- Cabeçalho: `titulo: 'Política de Privacidade'`, `versao: '1.0'`, `data: 'dezembro de 2026'`, `idioma: 'Português do Brasil'`. A linha exibida é `Versão 1.0 · dezembro de 2026 · Português do Brasil` (o estilo visual em caixa alta vem de CSS; o texto no DOM preserva a grafia).
- Conteúdo fiel ao publicado: o jogo/aplicativo funciona offline e não coleta, não transmite e não compartilha dados pessoais; não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo; não se conecta à internet; dados de jogo/preferências ficam apenas no aparelho e são apagados ao desinstalar; o backup automático em nuvem fica desativado; não há anúncios, compras ou assinaturas; o contato é `SITE.emailContato` (`mailto:`).
- `para-de-me-ligar.ts` mantém os fatos da política publicada do app (`PRIVACY_POLICY.md`): não solicita permissão para ler contatos (triagem feita pelo Android), não armazena histórico ou áudio de chamadas, usa o filtro de chamadas do Android (`CallScreeningService`) e guarda apenas a preferência de ativação no aparelho.
- A seção `contato` é a última e contém o link `mailto:allan.souza.batista.1991@gmail.com`.

## Termos de uso

- `createTermsDocument(app)` usa o `nome` do app e segue o padrão de app gratuito e offline (fato verificado dos três apps atuais). Para um app novo com fatos diferentes, adapte o documento ao caso real antes de publicar.
- 7 seções, nesta ordem: `uso-do-aplicativo` ("Uso do aplicativo"), `gratuidade-e-ausencia-de-anuncios-e-compras` ("Gratuidade e ausência de anúncios e compras"), `dados-e-privacidade` ("Dados e privacidade", com link para `privacyPath(app.slug)`), `propriedade-intelectual` ("Propriedade intelectual"), `isencoes-e-limitacao-de-responsabilidade` ("Isenções e limitação de responsabilidade"), `alteracoes` ("Alterações") e `contato` ("Contato").
- Termos não têm `versao`; exibem `dezembro de 2026 · Português do Brasil` e o e-mail de contato. Não mencionam foro, legislação aplicável nem afirmação de coleta de dados.
- Afirmam que o app é gratuito, funciona offline e que não há anúncios nem compras dentro do aplicativo.

## Regras de conteúdo

- Nunca adicione afirmações de coleta, transmissão, anúncios ou compras fora das negações já publicadas.
- Termos como "anúncios" e "compras" só podem aparecer em títulos de seção ou em frases negadas ("não", "nem", "sem").
- Vocabulário proibido nos documentos: `play.google.com`, "Baixar", "Download", "Instalar", "Play Store", "grátis", `github.com/allanbatista`.
- Não altere os textos publicados de Mata Barata, Melodia do Sorriso e Para de me Ligar! sem atualizar também as políticas publicadas de origem; os testes conferem as frases literais.

## Como atualizar

1. Edite o documento estruturado em `src/data/policies/` (ou `terms.ts` para os termos).
2. Ao mudar versão/data de uma política, atualize `versao`/`data` no documento e a descrição correspondente em `src/lib/meta.ts` (`privacyDescriptions` cita "versão 1.0, dezembro de 2026"; `termsDescriptions` cita "dezembro de 2026").
3. Atualize os literais normativos em `src/lib/meta.test.ts`, `src/data/policies/policies.test.ts` e `e2e/content.spec.ts` se as frases ou datas mudarem.
4. Rode `pnpm test` e `pnpm test:e2e`; as rotas `/{slug}/politica-de-privacidade` e `/{slug}/termos-de-uso` são renderizadas por `PolicyLayout` + `PolicyDocumentView` e continuam válidas por URL direta (com ou sem barra final).
5. Nunca registre dados pessoais reais de usuários, credenciais ou links para lojas/repositórios privados nos documentos.
