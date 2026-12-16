import { describe, expect, it } from 'vitest';
import { apps } from '@/data/apps';
import { META } from './meta';

const mataBarata = apps[0];
const melodia = apps[1];

const normativeTitles = [
  'Apps — apps.allanbatista.com.br',
  'Mata Barata — Apps',
  'Melodia do Sorriso — Apps',
  'Política de Privacidade — Mata Barata · Apps',
  'Termos de Uso — Mata Barata · Apps',
  'Política de Privacidade — Melodia do Sorriso · Apps',
  'Termos de Uso — Melodia do Sorriso · Apps',
  'Página não encontrada — Apps',
];

const normativeDescriptions = [
  'Portal de apps de Allan Batista: Mata Barata e Melodia do Sorriso, com páginas próprias, políticas de privacidade e termos de uso.',
  'Mata Barata é um jogo arcade em pixel art para crianças de 6 a 12 anos: espante baratas com a raquete, com multi-toque e modo offline no Android.',
  'Melodia do Sorriso é um jogo de escovação para crianças de 2 a 5 anos: dez bichinhos, 10 fases, 19 etapas e 30 alvos, com ajuda adaptativa e offline.',
  'Política de privacidade do Mata Barata, versão 1.0, dezembro de 2026: o jogo funciona offline e não coleta, não transmite e não compartilha dados pessoais.',
  'Termos de uso do Mata Barata, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'Política de privacidade do Melodia do Sorriso, versão 1.0, dezembro de 2026: offline e sem coleta, transmissão ou compartilhamento de dados pessoais.',
  'Termos de uso do Melodia do Sorriso, dezembro de 2026: aplicativo gratuito, offline, sem anúncios e sem compras, com contato de suporte.',
  'A página procurada não existe no portal de apps de Allan Batista. Volte ao início para ver os aplicativos disponíveis.',
];

const allMeta = [
  META.home,
  META.app(mataBarata),
  META.app(melodia),
  META.privacidade(mataBarata),
  META.termos(mataBarata),
  META.privacidade(melodia),
  META.termos(melodia),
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
    expect(new Set(titles).size).toBe(8);
    expect(new Set(descriptions).size).toBe(8);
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

  it('marks only the 404 as noindex', () => {
    expect(META.naoEncontrada.robots).toBe('noindex');
    expect(META.home).not.toHaveProperty('robots');
    expect(META.app(mataBarata)).not.toHaveProperty('robots');
    expect(META.privacidade(melodia)).not.toHaveProperty('robots');
    expect(META.termos(mataBarata)).not.toHaveProperty('robots');
  });
});
