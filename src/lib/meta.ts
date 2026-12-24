import type { App, AppSlug } from '@/data/apps';
import { appPath, privacyPath, termsPath } from '@/lib/paths';

export interface RouteMeta {
  title: string;
  description: string;
  robots?: string;
  path?: string;
  image: string;
  imageAlt: string;
  type: 'website' | 'article';
}

const appDescriptions: Record<AppSlug, string> = {
  'corre-pudim':
    'Corre, Pudim! é um jogo infantil de corrida 3D para Android. Corra com Cacau, Pipoca ou Pingo, salte para pegar estrelas e mantenha Caramelo à distância.',
  'mata-barata':
    'Mata Barata é um jogo arcade em pixel art para crianças de 6 a 12 anos: espante baratas com a raquete, com multi-toque e modo offline no Android.',
  'melodia-do-sorriso':
    'Melodia do Sorriso é um jogo de escovação para crianças de 2 a 5 anos: dez bichinhos, 10 fases, 19 etapas e 30 alvos, com ajuda adaptativa e offline.',
  'super-worms':
    'Super Worms é uma arena subterrânea 2.5D para Android: escave túneis 200x200, colete minérios, evolua e combata com corda ninja e modo em rede.',
  'para-de-me-ligar':
    'Para de me Ligar! é um utilitário Android que bloqueia chamadas de números fora da agenda, sem ler contatos e com funcionamento offline.',
};

const privacyDescriptions: Record<AppSlug, string> = {
  'corre-pudim':
    'Política de privacidade de Corre, Pudim!, jogo infantil para Android que funciona offline e não coleta dados pessoais.',
  'mata-barata':
    'Política de privacidade do Mata Barata, versão 1.0, dezembro de 2026: o jogo funciona offline e não coleta, não transmite e não compartilha dados pessoais.',
  'melodia-do-sorriso':
    'Política de privacidade do Melodia do Sorriso, versão 1.0, dezembro de 2026: offline e sem coleta, transmissão ou compartilhamento de dados pessoais.',
  'super-worms':
    'Política de privacidade do Super Worms, versão 1.0, dezembro de 2026: sem coleta de dados pessoais e multiplayer local opcional em LAN.',
  'para-de-me-ligar':
    'Política de privacidade do Para de me Ligar!, versão 1.0, dezembro de 2026: utilitário offline, sem coleta, transmissão ou compartilhamento de dados.',
};

const termsDescriptions: Record<AppSlug, string> = {
  'corre-pudim':
    'Termos de uso de Corre, Pudim!, jogo infantil gratuito para Android que funciona offline, sem anúncios nem compras.',
  'mata-barata':
    'Termos de uso do Mata Barata, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'melodia-do-sorriso':
    'Termos de uso do Melodia do Sorriso, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'super-worms':
    'Termos de uso do Super Worms, dezembro de 2026: aplicativo gratuito, offline no modo solo, sem anúncios e sem compras, com contato de suporte.',
  'para-de-me-ligar':
    'Termos de uso do Para de me Ligar!, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
};

export const META = {
  home: {
    title: 'Apps — apps.allanbatista.com.br',
    description:
      'Apps de Allan Batista: Mata Barata, Melodia do Sorriso, Super Worms, Corre, Pudim! e Para de me Ligar!, com hotsites, políticas e termos de uso.',
    path: '/',
    image: '/og/home.png',
    imageAlt: 'Apps para Android feitos por Allan Batista: Mata Barata, Melodia do Sorriso, Super Worms, Corre, Pudim! e Para de me Ligar!',
    type: 'website',
  },
  app(app: App): RouteMeta {
    return {
      title: `${app.nome} — Apps`,
      description: appDescriptions[app.slug],
      path: appPath(app.slug),
      image: `/og/${app.slug}.png`,
      imageAlt: app.slug === 'corre-pudim' ? app.altImagem : `Capa de ${app.nome} no portal Apps`,
      type: 'website',
    };
  },
  privacidade(app: App): RouteMeta {
    return {
      title: `Política de Privacidade — ${app.nome} · Apps`,
      description: privacyDescriptions[app.slug],
      path: privacyPath(app.slug),
      image: `/og/${app.slug}.png`,
      imageAlt: app.slug === 'corre-pudim' ? app.altImagem : `Capa de ${app.nome} no portal Apps`,
      type: 'article',
    };
  },
  termos(app: App): RouteMeta {
    return {
      title: `Termos de Uso — ${app.nome} · Apps`,
      description: termsDescriptions[app.slug],
      path: termsPath(app.slug),
      image: `/og/${app.slug}.png`,
      imageAlt: app.slug === 'corre-pudim' ? app.altImagem : `Capa de ${app.nome} no portal Apps`,
      type: 'article',
    };
  },
  naoEncontrada: {
    title: 'Página não encontrada — Apps',
    description:
      'A página procurada não existe no portal de apps de Allan Batista. Volte ao início para ver os aplicativos disponíveis.',
    robots: 'noindex',
    image: '/og/home.png',
    imageAlt: 'Apps para Android feitos por Allan Batista',
    type: 'website',
  },
} as const;
