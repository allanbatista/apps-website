export type AppSlug = 'mata-barata' | 'melodia-do-sorriso' | 'para-de-me-ligar' | 'corre-pudim';

export type DestaqueToken = 'verde' | 'coral' | 'roxo';

export type GrupoToken = 'jogos' | 'utilitarios';

export interface Grupo {
  id: GrupoToken;
  titulo: string;
}

export const grupos: readonly Grupo[] = [
  { id: 'jogos', titulo: 'Jogos' },
  { id: 'utilitarios', titulo: 'Utilitários' },
];

export interface Captura {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface App {
  slug: AppSlug;
  nome: string;
  grupo: GrupoToken;
  resumo: string;
  segmento: string;
  faixaEtaria?: string;
  descricao: string;
  recursos: string[];
  plataforma: string;
  pacote: string;
  versao: string;
  inDevelopment?: boolean;
  concept?: { cover: Captura; screens: Captura };
  icone: string;
  altImagem: string;
  destaque: DestaqueToken;
  capturas: Captura[];
  screenshotContext?: string;
  repositorio?: string | null;
}

export const apps: readonly App[] = [
  {
    slug: 'mata-barata',
    nome: 'Mata Barata',
    grupo: 'jogos',
    resumo:
      'Jogo arcade em pixel art: as baratas surgem das bordas e você as espanta com a raquete.',
    segmento: 'Jogo arcade',
    faixaEtaria: '6 a 12 anos',
    descricao:
      'Mata Barata é um jogo arcade casual em pixel art para crianças de 6 a 12 anos: as baratas surgem das bordas da tela e o jogador toca para espantá-las com a raquete, com multi-toque obrigatório. O jogo funciona offline e traz pontuação, moedas, skins de raquete, upgrades e mundos como Cozinha, Banheiro, Quarto, Porão e Quintal/Rua.',
    recursos: [
      'Baratas surgem das bordas da tela e são espantadas com a raquete',
      'Multi-toque obrigatório para acertar várias baratas ao mesmo tempo',
      'Pontuação, moedas, skins de raquete e upgrades',
      'Baratas especiais',
      'Mundos Cozinha, Banheiro, Quarto, Porão e Quintal/Rua',
      'Funciona offline',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.matabarata',
    versao: '1.0.0',
    icone: '/apps/mata-barata.png',
    altImagem:
      'Ícone do Mata Barata: barata de olhos grandes e raquete de madeira sobre fundo verde em pixel art',
    destaque: 'verde',
    capturas: [
      {
        src: '/apps/mata-barata/captura-1.webp',
        alt: 'Tela inicial do Mata Barata com os botões Jogar, Mundos, Config e Sair',
        width: 1280,
        height: 720,
      },
      {
        src: '/apps/mata-barata/captura-2.webp',
        alt: 'Cena do Mata Barata no mundo Cozinha, com baratas e a raquete',
        width: 1280,
        height: 720,
      },
    ],
  },
  {
    slug: 'melodia-do-sorriso',
    nome: 'Melodia do Sorriso',
    grupo: 'jogos',
    resumo:
      'Jogo de escovação: limpe os dentes de dez bichinhos e reúna as vozes deles em um coral.',
    segmento: 'Jogo infantil',
    faixaEtaria: '2 a 5 anos',
    descricao:
      'Melodia do Sorriso é um jogo infantil de escovação para crianças de 2 a 5 anos: a criança limpa os dentes de dez bichinhos e reúne as vozes deles em um coral. A campanha tem 10 fases, 19 etapas e 30 alvos, com toques de um dedo, áreas generosas e ajuda adaptativa. O aplicativo funciona offline.',
    recursos: [
      'Dez bichinhos para escovar os dentes',
      'Coral com as vozes dos bichinhos',
      'Campanha com 10 fases, 19 etapas e 30 alvos',
      'Toques de um dedo, com áreas generosas',
      'Ajuda adaptativa quando a criança precisa',
      'Funciona offline',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.melodiadosorriso',
    versao: '2.1.0',
    icone: '/apps/melodia-do-sorriso.png',
    altImagem:
      'Ilustração do Melodia do Sorriso: um dente sorridente com escova de dentes e notas musicais em coral e menta',
    destaque: 'coral',
    capturas: [
      {
        src: '/apps/melodia-do-sorriso/captura-1.webp',
        alt: 'Capa do Melodia do Sorriso com o dente sorridente e notas musicais',
        width: 1280,
        height: 720,
      },
      {
        src: '/apps/melodia-do-sorriso/captura-2.webp',
        alt: 'Card do Melodia do Sorriso sobre escovação, canto, sorriso e modo offline',
        width: 1280,
        height: 720,
      },
    ],
  },
  {
    slug: 'para-de-me-ligar',
    nome: 'Para de me Ligar!',
    grupo: 'utilitarios',
    resumo:
      'Bloqueia chamadas de números que não estão salvos na agenda, sem ler seus contatos.',
    segmento: 'Utilitário',
    descricao:
      'Para de me Ligar! é um utilitário Android para bloquear chamadas de números que não estão salvos na agenda: o próprio sistema encaminha ao aplicativo apenas chamadas de números desconhecidos. O aplicativo usa o CallScreeningService do Android 10 ou superior, não pede permissão para ler contatos, funciona offline e não coleta dados pessoais. Chamadas com identificador oculto, restrito ou indisponível não são encaminhadas ao serviço pelo Android.',
    recursos: [
      'Bloqueia chamadas de números fora da agenda',
      'Usa o CallScreeningService do Android 10 ou superior',
      'Não pede permissão para ler contatos',
      'Ativação e desativação do bloqueio em um toque',
      'Funciona offline e não coleta dados pessoais',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.parademeligar',
    versao: '1.0.3',
    icone: '/apps/para-de-me-ligar.png',
    altImagem:
      'Ícone do Para de me Ligar!: telefone com traço vermelho de bloqueio sobre fundo roxo',
    destaque: 'roxo',
    capturas: [
      {
        src: '/apps/para-de-me-ligar/captura-1.webp',
        alt: 'Tela do Para de me Ligar! com o bloqueio de chamadas ativado',
        width: 720,
        height: 1600,
      },
      {
        src: '/apps/para-de-me-ligar/captura-2.webp',
        alt: 'Tela do Para de me Ligar! com o bloqueio de chamadas desativado',
        width: 720,
        height: 1600,
      },
    ],
  },
  {
    slug: 'corre-pudim',
    nome: 'Corre, Pudim!',
    grupo: 'jogos',
    resumo: 'Corra pelo parque, junte estrelas e ganhe um abraço de uma bolha gigante!',
    segmento: 'Jogo infantil',
    descricao:
      'Escolha Pudim, Pipoca ou Pingo para uma corrida de pega-pega. Deslize o dedo para guiar seu amigo, pule poças e contorne vasos. Quando as três bolhinhas de proteção estouram, a bolha rosa alcança você para dar um abraço.',
    recursos: [
      'Três amigos para escolher, todos com os mesmos controles',
      'Corrida com um dedo, com estrelas para coletar pelo caminho',
      'Três bolhinhas de proteção em cada corrida',
      'Funciona offline, sem cadastro',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.correpudim',
    versao: '0.1.0',
    inDevelopment: true,
    icone: '/apps/corre-pudim.png',
    altImagem: 'Pudim, a capivara caramelo de lenço coral, sorrindo sobre fundo amarelo',
    destaque: 'coral',
    capturas: [
      {
        src: '/apps/corre-pudim/captura-inicio.webp',
        alt: 'Tela inicial do jogo com Pudim, Pipoca e Pingo, Pudim selecionado e botão Jogar',
        width: 720,
        height: 1280,
      },
      {
        src: '/apps/corre-pudim/captura-corrida.webp',
        alt: 'Pipoca corre em direção a uma poça, com três bolhas de proteção e uma mão indicando o gesto de pular',
        width: 720,
        height: 1280,
      },
      {
        src: '/apps/corre-pudim/captura-pausa.webp',
        alt: 'Corrida pausada com Pipoca acima do painel e botões Continuar e Início',
        width: 720,
        height: 1280,
      },
      {
        src: '/apps/corre-pudim/captura-resultado.webp',
        alt: 'Pipoca abraça a bolha rosa na tela de resultado, com oito estrelas e botões De novo e Início',
        width: 720,
        height: 1280,
      },
    ],
    screenshotContext: 'Capturas da versão 0.1.0 em execução no Godot para desktop.',
    concept: {
      cover: {
        src: '/apps/corre-pudim/conceito.webp',
        alt: 'Pipoca, Pudim e Pingo correm da bolha rosa ao lado da trilha de estrelas do parque',
        width: 1536,
        height: 1024,
      },
      screens: {
        src: '/apps/corre-pudim/telas-conceituais.webp',
        alt: 'Conceito de quatro telas do jogo: escolha do personagem, corrida, pausa e resultado com o total de estrelas',
        width: 1774,
        height: 887,
      },
    },
  },
];
