import { describe, expect, it } from 'vitest';
import { apps } from '@/data/apps';
import { META } from './meta';

const mataBarata = apps[0];
const melodia = apps[1];
const superWorms = apps[2];
const paraDeMeLigar = apps[3];
const correPudim = apps[4];

const normativeTitles = [
  'Apps — apps.allanbatista.com.br',
  'Mata Barata — Apps',
  'Melodia do Sorriso — Apps',
  'Super Worms — Apps',
  'Para de me Ligar! — Apps',
  'Política de Privacidade — Mata Barata · Apps',
  'Termos de Uso — Mata Barata · Apps',
  'Política de Privacidade — Melodia do Sorriso · Apps',
  'Termos de Uso — Melodia do Sorriso · Apps',
  'Política de Privacidade — Super Worms · Apps',
  'Termos de Uso — Super Worms · Apps',
  'Política de Privacidade — Para de me Ligar! · Apps',
  'Termos de Uso — Para de me Ligar! · Apps',
  'Corre, Pudim! — Apps',
  'Política de Privacidade — Corre, Pudim! · Apps',
  'Termos de Uso — Corre, Pudim! · Apps',
  'Página não encontrada — Apps',
];

const normativeDescriptions = [
  'Apps de Allan Batista: Mata Barata, Melodia do Sorriso, Super Worms, Corre, Pudim! e Para de me Ligar!, com hotsites, políticas e termos de uso.',
  'Mata Barata é um jogo arcade em pixel art para crianças de 6 a 12 anos: espante baratas com a raquete, com multi-toque e modo offline no Android.',
  'Melodia do Sorriso é um jogo de escovação para crianças de 2 a 5 anos: dez bichinhos, 10 fases, 19 etapas e 30 alvos, com ajuda adaptativa e offline.',
  'Super Worms é uma arena subterrânea 2.5D para Android: escave túneis 200x200, colete minérios, evolua e combata com corda ninja e modo em rede.',
  'Para de me Ligar! é um utilitário Android que bloqueia chamadas de números fora da agenda, sem ler contatos e com funcionamento offline.',
  'Política de privacidade do Mata Barata, versão 1.0, dezembro de 2026: o jogo funciona offline e não coleta, não transmite e não compartilha dados pessoais.',
  'Termos de uso do Mata Barata, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'Política de privacidade do Melodia do Sorriso, versão 1.0, dezembro de 2026: offline e sem coleta, transmissão ou compartilhamento de dados pessoais.',
  'Termos de uso do Melodia do Sorriso, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'Política de privacidade do Super Worms, versão 1.0, dezembro de 2026: sem coleta de dados pessoais e multiplayer local opcional em LAN.',
  'Termos de uso do Super Worms, dezembro de 2026: aplicativo gratuito, offline no modo solo, sem anúncios e sem compras, com contato de suporte.',
  'Política de privacidade do Para de me Ligar!, versão 1.0, dezembro de 2026: utilitário offline, sem coleta, transmissão ou compartilhamento de dados.',
  'Termos de uso do Para de me Ligar!, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'Corre, Pudim! é um jogo infantil de corrida 3D para Android. Corra com Cacau, Pipoca ou Pingo, salte para pegar estrelas e mantenha Caramelo à distância.',
  'Política de privacidade de Corre, Pudim!, jogo infantil para Android que funciona offline e não coleta dados pessoais.',
  'Termos de uso de Corre, Pudim!, jogo infantil gratuito para Android que funciona offline, sem anúncios nem compras.',
  'A página procurada não existe no portal de apps de Allan Batista. Volte ao início para ver os aplicativos disponíveis.',
];

const allMeta = [
  META.home,
  META.app(mataBarata),
  META.app(melodia),
  META.app(superWorms),
  META.app(paraDeMeLigar),
  META.privacidade(mataBarata),
  META.termos(mataBarata),
  META.privacidade(melodia),
  META.termos(melodia),
  META.privacidade(superWorms),
  META.termos(superWorms),
  META.privacidade(paraDeMeLigar),
  META.termos(paraDeMeLigar),
  META.app(correPudim),
  META.privacidade(correPudim),
  META.termos(correPudim),
  META.naoEncontrada,
];

describe('meta', () => {
  it('uses the normative titles and descriptions verbatim', () => {
    expect(allMeta.map((entry) => entry.title)).toEqual(normativeTitles);
    expect(allMeta.map((entry) => entry.description)).toEqual(normativeDescriptions);
  });

  it('keeps titles and descriptions unique', () => {
    const titles = allMeta.map((entry) => entry.title);
    const descriptions = allMeta.map((entry) => entry.description);
    expect(new Set(titles).size).toBe(allMeta.length);
    expect(new Set(descriptions).size).toBe(allMeta.length);
  });

  it('keeps descriptions between 50 and 160 characters', () => {
    for (const entry of allMeta) {
      expect(entry.description.length).toBeGreaterThanOrEqual(50);
      expect(entry.description.length).toBeLessThanOrEqual(160);
    }
  });

  it('builds app and document titles with the app name and Apps brand', () => {
    expect(META.app(mataBarata).title).toBe(`${mataBarata.nome} — Apps`);
    expect(META.privacidade(mataBarata).title).toBe(
      `Política de Privacidade — ${mataBarata.nome} · Apps`,
    );
    expect(META.termos(melodia).title).toBe(`Termos de Uso — ${melodia.nome} · Apps`);
  });

  it('defines canonical path, Open Graph image and type per route', () => {
    expect(META.home).toMatchObject({
      path: '/',
      image: '/og/home.png',
      type: 'website',
    });
    for (const app of apps) {
      expect(META.app(app)).toMatchObject({
        path: `/${app.slug}`,
        image: `/og/${app.slug}.png`,
        type: 'website',
      });
      expect(META.privacidade(app)).toMatchObject({
        path: `/${app.slug}/politica-de-privacidade`,
        image: `/og/${app.slug}.png`,
        type: 'article',
      });
      expect(META.termos(app)).toMatchObject({
        path: `/${app.slug}/termos-de-uso`,
        image: `/og/${app.slug}.png`,
        type: 'article',
      });
    }
    expect('path' in META.naoEncontrada).toBe(false);
    expect(META.naoEncontrada).toMatchObject({
      image: '/og/home.png',
      type: 'website',
    });
  });

  it('marks only the 404 as noindex', () => {
    expect(META.naoEncontrada.robots).toBe('noindex');
    expect(META.home).not.toHaveProperty('robots');
    expect(META.app(mataBarata)).not.toHaveProperty('robots');
    expect(META.privacidade(melodia)).not.toHaveProperty('robots');
    expect(META.termos(mataBarata)).not.toHaveProperty('robots');
  });
});
