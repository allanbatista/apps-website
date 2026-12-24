export type AppSlug =
  | 'mata-barata'
  | 'melodia-do-sorriso'
  | 'super-worms'
  | 'para-de-me-ligar'
  | 'corre-pudim';

export type DestaqueToken = 'verde' | 'coral' | 'ciano' | 'roxo';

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
    slug: 'super-worms',
    nome: 'Super Worms',
    grupo: 'jogos',
    resumo:
      'Arena subterrânea 2.5D em tempo real: escave túneis, colete minérios, evolua e combata com corda ninja.',
    segmento: 'Jogo de ação',
    descricao:
      'Super Worms é um jogo de ação e artilharia subterrânea 2.5D em orientação horizontal para Android. Você começa isolado apenas com uma pá em um mapa 200x200, escava túneis em corte limpo, coleta minérios e caixas de suprimentos, enfrenta pedras duras com picareta, evolui de Recruta até Veterano e combate bots ou amigos em rede local nos modos Solo, PvP e Equipes, com suporte a Português, Inglês e Espanhol.',
    recursos: [
      'Mapa subterrâneo destrutível 200x200 em corte transversal limpo 2.5D',
      'Progressão do zero: comece apenas com pá e evolua de Recruta a Veterano',
      'Pedras duras exigem picareta ou explosivos e veios liberam moedas',
      'Caixas de suprimentos, armas variadas e corda ninja para escalar túneis',
      'Modos Solo vs Bots, PvP livre, Equipes e multiplayer em rede local',
      'Interface horizontal para Android em Português, Inglês e Espanhol',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.superworms',
    versao: '1.0.0',
    icone: '/apps/super-worms.png',
    altImagem:
      'Ícone do Super Worms: minhoca estilizada com óculos de lanterna e pá em uma cavidade subterrânea ao lado de uma caixa ciano',
    destaque: 'ciano',
    capturas: [
      {
        src: '/apps/super-worms/captura-1.webp',
        alt: 'Início de partida do Super Worms com a minhoca isolada na cavidade circular segurando apenas a pá',
        width: 1280,
        height: 720,
      },
      {
        src: '/apps/super-worms/captura-2.webp',
        alt: 'Túnel escavado no Super Worms revelando uma caixa de suprimentos ciano com holograma',
        width: 1280,
        height: 720,
      },
      {
        src: '/apps/super-worms/captura-3.webp',
        alt: 'Combate avançado no Super Worms com minhoca Veterana, rifle de plasma e inimigo Combatente',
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
    resumo: 'Corra com Cacau, Pipoca ou Pingo pelo parque e salte para pegar estrelas enquanto Caramelo corre atrás de você.',
    segmento: 'Jogo infantil',
    descricao:
      'Toque em Jogar para começar uma corrida 3D pelas curvas de um parque sem fim. Encoste o dedo sobre o personagem para começar o gesto e deslize para guiá-lo. Seu personagem acelera aos poucos. Caramelo, um pudim de sobremesa com braços, mantém o passo. Ao perder estrelas, seu personagem desacelera e recua. Se Caramelo alcançar você, dá um abraço.',
    recursos: [
      'Estrelas mais espaçadas pelo parque, algumas só ao alcance de um salto',
      'Rampas, troncos e fardos de feno pelo caminho',
      'Cacau, a capivara, atrai estrelas próximas',
      'Pipoca, a coelha, pode dar um segundo salto no ar',
      'Pingo, o pintinho, plana enquanto você mantém o toque durante o salto',
      'Música e efeitos sonoros',
      'Funciona offline, sem cadastro',
    ],
    plataforma: 'Android',
    pacote: 'br.com.allanbatista.correpudim',
    versao: '0.3.1',
    inDevelopment: true,
    icone: '/apps/corre-pudim.png',
    altImagem: 'Cacau, a capivara caramelo de lenço coral, sorrindo sobre fundo amarelo',
    destaque: 'coral',
    capturas: [
      {
        src: '/apps/corre-pudim/captura-inicio.webp',
        alt: 'Tela inicial com Cacau, Pipoca e Pingo. Cacau está selecionada e exibe a habilidade de atrair estrelas.',
        width: 432,
        height: 960,
      },
      {
        src: '/apps/corre-pudim/captura-corrida.webp',
        alt: 'Caramelo corre atrás de Cacau. À frente estão uma poça, um tronco, uma rampa e um fardo de feno. Uma mão indica onde tocar para mover Cacau ou saltar.',
        width: 432,
        height: 960,
      },
      {
        src: '/apps/corre-pudim/captura-rampa.webp',
        alt: 'Cacau salta de uma rampa de madeira em direção a uma estrela no ar.',
        width: 432,
        height: 960,
      },
      {
        src: '/apps/corre-pudim/captura-resultado.webp',
        alt: 'Caramelo e Cacau aparecem juntos na tela de resultado, com a pontuação e os botões De novo e Início.',
        width: 432,
        height: 960,
      },
    ],
    screenshotContext: 'Capturas da versão 0.3.1 em execução no Godot para desktop.',
  },
];
