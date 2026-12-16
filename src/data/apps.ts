export type AppSlug = 'mata-barata' | 'melodia-do-sorriso';

export type DestaqueToken = 'verde' | 'coral';

export interface App {
  slug: AppSlug;
  nome: string;
  resumo: string;
  segmento: string;
  faixaEtaria?: string;
  descricao: string;
  recursos: string[];
  plataforma: string;
  icone: string;
  altImagem: string;
  destaque: DestaqueToken;
  repositorio?: string | null;
}

export const apps: readonly App[] = [
  {
    slug: 'mata-barata',
    nome: 'Mata Barata',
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
    icone: '/apps/mata-barata.png',
    altImagem:
      'Ícone do Mata Barata: barata de olhos grandes e raquete de madeira sobre fundo verde em pixel art',
    destaque: 'verde',
  },
  {
    slug: 'melodia-do-sorriso',
    nome: 'Melodia do Sorriso',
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
    icone: '/apps/melodia-do-sorriso.png',
    altImagem:
      'Ilustração do Melodia do Sorriso: um dente sorridente com escova de dentes e notas musicais em coral e menta',
    destaque: 'coral',
  },
];
