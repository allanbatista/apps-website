import { describe, expect, it } from 'vitest';
import { apps } from '@/data/apps';
import { absoluteUrl, playStoreUrl, playTestUrl } from './links';

describe('links', () => {
  it('monta o link de teste oficial de cada app a partir do pacote Android', () => {
    for (const app of apps) {
      expect(playTestUrl(app)).toBe(`https://play.google.com/apps/testing/${app.pacote}`);
      expect(playStoreUrl(app)).toBe(
        `https://play.google.com/store/apps/details?id=${app.pacote}`,
      );
    }
  });

  it('mantém um pacote Android único por app', () => {
    const pacotes = apps.map((app) => app.pacote);
    expect(new Set(pacotes).size).toBe(apps.length);
    for (const pacote of pacotes) {
      expect(pacote).toMatch(/^br\.com\.allanbatista\.[a-z]+$/);
    }
  });

  it('resolve URLs absolutas contra o domínio do portal', () => {
    expect(absoluteUrl('/og/home.png')).toBe('https://apps.allanbatista.com.br/og/home.png');
  });
});
