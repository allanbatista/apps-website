import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACCENTS } from './accents';
import type { App } from '@/data/apps';
import { apps, grupos } from '@/data/apps';
import { appSlugs, findApp } from './catalog';

const blockedVocabulary = [
  /play\.google\.com/i,
  /baixar/i,
  /download/i,
  /instalar/i,
  /play store/i,
  /loja/i,
  /grátis/i,
  /anúncio/i,
  /compra/i,
  /assinatura/i,
  /avaliaç/i,
];

function catalogText(app: App): string {
  return [
    app.nome,
    app.resumo,
    app.segmento,
    app.faixaEtaria ?? '',
    app.descricao,
    ...app.recursos,
    app.plataforma,
    app.altImagem,
  ].join(' ');
}

describe('catalog', () => {
  it('lists the catalog apps in fixed order', () => {
    expect(apps).toHaveLength(5);
    expect(apps.map((app) => app.slug)).toEqual([
      'mata-barata',
      'melodia-do-sorriso',
      'super-worms',
      'para-de-me-ligar',
      'corre-pudim',
    ]);
    expect(apps.map((app) => app.nome)).toEqual([
      'Mata Barata',
      'Melodia do Sorriso',
      'Super Worms',
      'Para de me Ligar!',
      'Corre, Pudim!',
    ]);
    expect(appSlugs).toEqual([
      'mata-barata',
      'melodia-do-sorriso',
      'super-worms',
      'para-de-me-ligar',
      'corre-pudim',
    ]);
  });

  it('groups the apps into Jogos and Utilitários', () => {
    expect(grupos).toEqual([
      { id: 'jogos', titulo: 'Jogos' },
      { id: 'utilitarios', titulo: 'Utilitários' },
    ]);
    expect(apps.map((app) => app.grupo)).toEqual(['jogos', 'jogos', 'jogos', 'utilitarios', 'jogos']);
  });

  it('uses unique kebab-case slugs and resolves them with findApp', () => {
    for (const app of apps) {
      expect(app.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(findApp(app.slug)).toBe(app);
    }
    expect(findApp('Mata-Barata')).toBe(apps[0]);
    expect(findApp('app-inexistente')).toBeNull();
    expect(findApp(undefined)).toBeNull();
    expect(new Set(appSlugs).size).toBe(apps.length);
  });

  it('keeps required fields non-empty and age range valid when present', () => {
    for (const app of apps) {
      expect(app.nome.trim()).not.toBe('');
      expect(app.resumo.trim()).not.toBe('');
      expect(app.segmento.trim()).not.toBe('');
      expect(app.plataforma.trim()).not.toBe('');
      expect(app.descricao.trim()).not.toBe('');
      expect(app.altImagem.trim()).not.toBe('');
      expect(app.recursos.length).toBeGreaterThanOrEqual(3);
      for (const item of app.recursos) {
        expect(item.trim()).not.toBe('');
      }
      if (app.faixaEtaria !== undefined) {
        expect(app.faixaEtaria.trim()).not.toBe('');
        expect(app.faixaEtaria).not.toBe('undefined');
        expect(app.faixaEtaria).not.toBe('null');
      }
    }
  });

  it('accepts a catalog record without faixaEtaria (generic segment and platform)', () => {
    const fixture: App = {
      slug: 'app-exemplo' as App['slug'],
      nome: 'App Exemplo',
      grupo: 'utilitarios',
      resumo: 'Um app de exemplo para o portal.',
      segmento: 'Utilitário',
      descricao: 'Registro de exemplo sem classificação etária.',
      recursos: ['Recurso um', 'Recurso dois', 'Recurso três'],
      plataforma: 'Web',
      pacote: 'br.com.allanbatista.appexemplo',
      versao: '0.1.0',
      icone: '/apps/app-exemplo.png',
      altImagem: 'Imagem do App Exemplo',
      destaque: 'verde',
      capturas: [],
    };
    expect(fixture.faixaEtaria).toBeUndefined();
    expect(fixture.segmento).toBe('Utilitário');
    expect(fixture.plataforma).toBe('Web');
  });

  it('points icons to existing files under public/apps', () => {
    for (const app of apps) {
      expect(app.icone.startsWith('/apps/')).toBe(true);
      const asset = path.resolve(process.cwd(), 'public', app.icone.replace(/^\//, ''));
      expect(existsSync(asset)).toBe(true);
    }
  });

  it('maps distinct destaque tokens present in ACCENTS', () => {
    expect(apps[0].destaque).toBe('verde');
    expect(apps[1].destaque).toBe('coral');
    expect(apps[2].destaque).toBe('ciano');
    expect(apps[3].destaque).toBe('roxo');
    expect(new Set(apps.map((app) => app.destaque)).size).toBe(4);
    for (const app of apps) {
      expect(ACCENTS[app.destaque]).toBeDefined();
    }
    expect(ACCENTS.verde.accent).toBe('#83C32F');
    expect(ACCENTS.coral.accent).toBe('#E85D4A');
    expect(ACCENTS.coral.accentAlt).toBe('#0E9F90');
    expect(ACCENTS.ciano.accent).toBe('#26C6DA');
    expect(ACCENTS.roxo.accent).toBe('#A78BFA');
  });

  it('uses the descriptive alt text from ux.md and keeps repositories hidden', () => {
    expect(apps[0].altImagem.startsWith('Ícone do Mata Barata')).toBe(true);
    expect(apps[1].altImagem.startsWith('Ilustração do Melodia do Sorriso')).toBe(true);
    expect(apps[2].altImagem.startsWith('Ícone do Super Worms')).toBe(true);
    expect(apps[3].altImagem.startsWith('Ícone do Para de me Ligar!')).toBe(true);
    for (const app of apps) {
      expect(app.repositorio ?? null).toBeNull();
    }
  });

  it('never uses blocked acquisition or monetization vocabulary', () => {
    for (const app of apps) {
      const text = catalogText(app);
      for (const pattern of blockedVocabulary) {
        expect(text).not.toMatch(pattern);
      }
    }
  });

  it('keeps age range and segment facts verified for each app', () => {
    expect(apps[0].segmento).toBe('Jogo arcade');
    expect(apps[0].faixaEtaria).toBe('6 a 12 anos');
    expect(apps[0].plataforma).toBe('Android');
    expect(apps[1].segmento).toBe('Jogo infantil');
    expect(apps[1].faixaEtaria).toBe('2 a 5 anos');
    expect(apps[1].plataforma).toBe('Android');
    expect(apps[2].segmento).toBe('Jogo de ação');
    expect(apps[2].faixaEtaria).toBeUndefined();
    expect(apps[2].plataforma).toBe('Android');
    expect(apps[3].segmento).toBe('Utilitário');
    expect(apps[3].faixaEtaria).toBeUndefined();
    expect(apps[3].plataforma).toBe('Android');
    expect(findApp('corre-pudim')).toMatchObject({
      segmento: 'Jogo infantil',
      plataforma: 'Android',
      pacote: 'br.com.allanbatista.correpudim',
      inDevelopment: true,
    });
    expect(findApp('corre-pudim')?.faixaEtaria).toBeUndefined();
  });
});
