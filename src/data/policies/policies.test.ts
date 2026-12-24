import { describe, expect, it } from 'vitest';
import { apps } from '../apps';
import { SITE } from '../site';
import { getPolicy, privacyPolicies } from './index';
import type { PolicyDocument } from './types';
import { privacyPath } from '@/lib/paths';

const privacyIds = [
  'resumo',
  'dados-coletados',
  'dados-armazenados-no-aparelho',
  'criancas',
  'permissoes-e-anuncios',
  'alteracoes-nesta-politica',
  'contato',
];

const privacyHeadings = [
  'Resumo',
  'Dados coletados',
  'Dados armazenados no aparelho',
  'Crianças',
  'Permissões e anúncios',
  'Alterações nesta política',
  'Contato',
];

const termsIds = [
  'uso-do-aplicativo',
  'gratuidade-e-ausencia-de-anuncios-e-compras',
  'dados-e-privacidade',
  'propriedade-intelectual',
  'isencoes-e-limitacao-de-responsabilidade',
  'alteracoes',
  'contato',
];

const termsHeadings = [
  'Uso do aplicativo',
  'Gratuidade e ausência de anúncios e compras',
  'Dados e privacidade',
  'Propriedade intelectual',
  'Isenções e limitação de responsabilidade',
  'Alterações',
  'Contato',
];

function blocksText(doc: PolicyDocument): string[] {
  return doc.sections.flatMap((section) =>
    section.blocks.map((block) => {
      if (block.type === 'paragraph') return block.text;
      if (block.type === 'list') return block.items.join(' ');
      return `${block.label} ${block.to}`;
    }),
  );
}

function plainText(doc: PolicyDocument): string {
  return [
    doc.titulo,
    ...doc.sections.map((section) => section.heading),
    ...blocksText(doc),
  ].join(' ');
}

describe('policies', () => {
  it('provides a privacy policy and terms for every catalog app', () => {
    for (const app of apps) {
      const privacy = getPolicy(app, 'politica-de-privacidade');
      const terms = getPolicy(app, 'termos-de-uso');
      expect(privacy).toBe(privacyPolicies[app.slug]);
      expect(privacy.id).toBe('politica-de-privacidade');
      expect(terms.id).toBe('termos-de-uso');
      expect(terms.titulo).toBe('Termos de Uso');
    }
  });

  it('keeps the 7 privacy sections, ids and order of ux.md', () => {
    for (const app of apps) {
      const doc = getPolicy(app, 'politica-de-privacidade');
      expect(doc.sections).toHaveLength(7);
      expect(doc.sections.map((section) => section.id)).toEqual(privacyIds);
      expect(doc.sections.map((section) => section.heading)).toEqual(privacyHeadings);
      expect(doc.titulo).toBe('Política de Privacidade');
      expect(doc.versao).toBe('1.0');
      expect(doc.data).toBe('dezembro de 2026');
      expect(doc.idioma).toBe('Português do Brasil');
    }
  });

  it('keeps the 7 terms sections, ids and order of ux.md without a version', () => {
    for (const app of apps) {
      const doc = getPolicy(app, 'termos-de-uso');
      expect(doc.sections).toHaveLength(7);
      expect(doc.sections.map((section) => section.id)).toEqual(termsIds);
      expect(doc.sections.map((section) => section.heading)).toEqual(termsHeadings);
      expect(doc.versao).toBeUndefined();
      expect(doc.data).toBe('dezembro de 2026');
      expect(doc.idioma).toBe('Português do Brasil');
    }
  });

  it('keeps the published Mata Barata privacy policy verbatim (D6/AC5.1)', () => {
    const doc = privacyPolicies['mata-barata'];
    const text = plainText(doc);
    const required = [
      'O jogo funciona offline e não coleta, não transmite e não compartilha dados pessoais',
      'Não há cadastro, conta, login, anúncios, compras ou ferramentas de análise.',
      'Nenhum dado pessoal é coletado.',
      'O jogo não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo.',
      'O jogo não se conecta à internet nem envia informações para servidores.',
      'Pontuação, moedas, skins, upgrades, recordes e preferências de som',
      'apagados quando o aplicativo é desinstalado',
      'O backup automático em nuvem fica desativado',
      'O jogo não exibe anúncios e não usa identificador de publicidade.',
      'Não há compras dentro do aplicativo nem assinaturas.',
      'Mudanças nesta política serão publicadas nesta mesma página com a data da atualização.',
    ];
    for (const phrase of required) {
      expect(text).toContain(phrase);
    }
  });

  it('keeps the published Melodia do Sorriso privacy policy verbatim (D8/AC5.2)', () => {
    const doc = privacyPolicies['melodia-do-sorriso'];
    const text = plainText(doc);
    const required = [
      'O aplicativo funciona totalmente offline e não coleta, não transmite e não compartilha dados pessoais',
      'Nenhum dado pessoal é coletado.',
      'O aplicativo não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo.',
      'O aplicativo não se conecta à internet nem envia informações para servidores.',
      'O progresso da campanha, as figurinhas conquistadas e as preferências de som, movimento reduzido e áreas de toque ampliadas',
      'apagados quando o aplicativo é desinstalado',
      'O backup automático em nuvem fica desativado',
      'planejado para crianças de 2 a 5 anos',
      'O aplicativo não exibe anúncios e não usa identificador de publicidade.',
      'Não há compras dentro do aplicativo nem assinaturas.',
    ];
    for (const phrase of required) {
      expect(text).toContain(phrase);
    }
  });

  it('ends both documents with a mailto contact and keeps the version line', () => {
    for (const app of apps) {
      for (const id of ['politica-de-privacidade', 'termos-de-uso'] as const) {
        const doc = getPolicy(app, id);
        const contact = doc.sections.at(-1);
        expect(contact?.id).toBe('contato');
        const links = contact?.blocks.filter((block) => block.type === 'link') ?? [];
        const email = app.slug === 'corre-pudim' ? 'allan@allanbatista.com.br' : SITE.emailContato;
        expect(links.some((block) => block.type === 'link' && block.to === `mailto:${email}`)).toBe(true);
      }
      const privacy = getPolicy(app, 'politica-de-privacidade');
      const versionLine = [`Versão ${privacy.versao}`, privacy.data, privacy.idioma].join(' · ');
      expect(versionLine).toBe('Versão 1.0 · dezembro de 2026 · Português do Brasil');
    }
  });

  it('builds standard terms per app without forum or data collection claims (C4/AC6)', () => {
    for (const app of apps) {
      const doc = getPolicy(app, 'termos-de-uso');
      const text = plainText(doc);
      expect(text).toContain(app.nome);
      expect(text).toContain('gratuito');
      expect(text).toContain('funciona offline');
      expect(text).toContain('Não há anúncios nem compras');
      expect(text).not.toMatch(/foro|legisla|coleta de dados/i);
      expect(text).not.toContain('Versão');
      const privacySection = doc.sections.find((section) => section.id === 'dados-e-privacidade');
      const links = privacySection?.blocks.filter((block) => block.type === 'link') ?? [];
      expect(
        links.some((block) => block.type === 'link' && block.to === privacyPath(app.slug)),
      ).toBe(true);
    }
  });

  it('negates monetization wording and avoids blocked vocabulary', () => {
    const blocked = /play\.google\.com|Baixar|Download|instalar|Play Store|grátis|github\.com\/allanbatista/i;
    for (const app of apps) {
      for (const id of ['politica-de-privacidade', 'termos-de-uso'] as const) {
        const doc = getPolicy(app, id);
        expect(JSON.stringify(doc)).not.toMatch(blocked);
        for (const section of doc.sections) {
          if (/anúncio/i.test(section.heading)) continue;
          for (const block of section.blocks) {
            const text =
              block.type === 'paragraph'
                ? block.text
                : block.type === 'list'
                  ? block.items.join(' ')
                  : block.label;
            for (const sentence of text.split(/(?<=[.!?])\s+/)) {
              if (/anúncio|compra/i.test(sentence)) {
                expect(sentence, `${app.slug}/${section.id}: ${sentence}`).toMatch(
                  /não|nem|sem/i,
                );
              }
            }
          }
        }
      }
    }
  });
});
