import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/App';
import { apps } from '@/data/apps';

const footerHrefs = [
  '/mata-barata',
  '/mata-barata/politica-de-privacidade',
  '/mata-barata/termos-de-uso',
  '/melodia-do-sorriso',
  '/melodia-do-sorriso/politica-de-privacidade',
  '/melodia-do-sorriso/termos-de-uso',
  '/super-worms',
  '/super-worms/politica-de-privacidade',
  '/super-worms/termos-de-uso',
  '/para-de-me-ligar',
  '/para-de-me-ligar/politica-de-privacidade',
  '/para-de-me-ligar/termos-de-uso',
  '/corre-pudim',
  '/corre-pudim/politica-de-privacidade',
  '/corre-pudim/termos-de-uso',
  'mailto:allan.souza.batista.1991@gmail.com',
  'https://allanbatista.com.br',
];

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

function metaContent(name: string): string | null {
  return document.head.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null;
}

afterEach(() => {
  document.head.querySelectorAll('meta[name="description"], meta[name="robots"]').forEach((el) => el.remove());
  document.title = '';
});

describe('AppRoutes', () => {
  it('renders the home with grouped cards, header brand and the footer anchors', () => {
    renderAt('/');

    expect(document.title).toBe('Apps — apps.allanbatista.com.br');
    expect(metaContent('description')?.length).toBeGreaterThanOrEqual(50);
    expect(metaContent('robots')).toBeNull();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Apps' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Jogos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Utilitários' })).toBeInTheDocument();

    const main = screen.getByRole('main');
    const cards = Array.from(main.querySelectorAll('a[data-destaque]'));
    expect(cards).toHaveLength(apps.length);
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      '/mata-barata',
      '/melodia-do-sorriso',
      '/super-worms',
      '/corre-pudim',
      '/para-de-me-ligar',
    ]);
    const jogos = within(main).getByRole('region', { name: 'Jogos' });
    expect(within(jogos).getAllByRole('link').map((card) => card.getAttribute('href'))).toEqual([
      '/mata-barata',
      '/melodia-do-sorriso',
      '/super-worms',
      '/corre-pudim',
    ]);
    const utilitarios = within(main).getByRole('region', { name: 'Utilitários' });
    expect(within(utilitarios).getAllByRole('link').map((card) => card.getAttribute('href'))).toEqual([
      '/para-de-me-ligar',
    ]);

    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: 'Apps' })).toHaveAttribute('href', '/');

    const footer = screen.getByRole('contentinfo');
    const anchors = within(footer).getAllByRole('link');
    expect(anchors).toHaveLength(footerHrefs.length);
    expect(anchors.map((anchor) => anchor.getAttribute('href'))).toEqual(footerHrefs);
    expect(
      within(footer).getByRole('link', { name: 'Política de Privacidade do Mata Barata' }),
    ).toBeInTheDocument();
    expect(
      within(footer).getByRole('link', { name: 'Termos de Uso do Melodia do Sorriso' }),
    ).toBeInTheDocument();
  });

  it.each(apps.map((app) => [app.slug, app.nome, app.segmento, app.plataforma, app.faixaEtaria ?? ''] as const))(
    'renders the app page %s with record badges and policy links',
    (slug, nome, segmento, plataforma, faixaEtaria) => {
      renderAt(`/${slug}`);
      const main = screen.getByRole('main');

      expect(document.title).toBe(`${nome} — Apps`);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1, name: nome })).toBeInTheDocument();
      expect(screen.getByText(segmento)).toBeInTheDocument();
      expect(screen.getByText(plataforma)).toBeInTheDocument();
      if (faixaEtaria) {
        expect(screen.getByText(faixaEtaria)).toBeInTheDocument();
      }
      expect(within(main).getByRole('heading', { level: 2, name: 'Recursos' })).toBeInTheDocument();

      const privacyCta = within(main).getByRole('link', { name: 'Ler a Política de Privacidade' });
      expect(privacyCta).toHaveAttribute('href', `/${slug}/politica-de-privacidade`);
      const termsCta = within(main).getByRole('link', { name: 'Ler os Termos de Uso' });
      expect(termsCta).toHaveAttribute('href', `/${slug}/termos-de-uso`);
      expect(within(main).getByRole('link', { name: /Voltar para todos os apps/ })).toHaveAttribute(
        'href',
        '/',
      );

      const current = screen.getByRole('contentinfo').querySelector('[aria-current="page"]');
      expect(current).toHaveAttribute('href', `/${slug}`);
      expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    },
  );

  it.each(apps.map((app) => [app.slug, app.nome] as const))(
    'renders the privacy policy for %s with 7 sections, version line and cross card',
    (slug, nome) => {
      renderAt(`/${slug}/politica-de-privacidade`);

      expect(document.title).toBe(`Política de Privacidade — ${nome} · Apps`);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1, name: 'Política de Privacidade' })).toBeInTheDocument();
      const main = screen.getByRole('main');
      expect(within(main).getByText('Versão 1.0 · dezembro de 2026 · Português do Brasil')).toBeInTheDocument();
      expect(within(main).getAllByRole('heading', { level: 2 })).toHaveLength(7);
      for (const heading of [
        'Resumo',
        'Dados coletados',
        'Dados armazenados no aparelho',
        'Crianças',
        'Permissões e anúncios',
        'Alterações nesta política',
        'Contato',
      ]) {
        expect(within(main).getAllByRole('heading', { level: 2, name: heading }).length).toBeGreaterThanOrEqual(1);
      }
      const cross = within(main).getByRole('link', { name: new RegExp(`Termos de Uso do ${nome}`) });
      expect(cross).toHaveAttribute('href', `/${slug}/termos-de-uso`);
      const contact = slug === 'corre-pudim'
        ? 'allan@allanbatista.com.br'
        : 'allan.souza.batista.1991@gmail.com';
      expect(within(main).getByRole('link', { name: contact })).toHaveAttribute('href', `mailto:${contact}`);

      const breadcrumbCurrent = within(main)
        .getByRole('navigation', { name: 'Trilha de navegação' })
        .querySelector('[aria-current="page"]');
      expect(breadcrumbCurrent).toHaveTextContent('Política de Privacidade');
    },
  );

  it.each(apps.map((app) => [app.slug, app.nome] as const))(
    'renders the terms of use for %s with 7 sections and a link to its privacy policy',
    (slug, nome) => {
      renderAt(`/${slug}/termos-de-uso`);

      expect(document.title).toBe(`Termos de Uso — ${nome} · Apps`);
      const main = screen.getByRole('main');
      expect(screen.getByRole('heading', { level: 1, name: 'Termos de Uso' })).toBeInTheDocument();
      expect(within(main).getByText('dezembro de 2026 · Português do Brasil')).toBeInTheDocument();
      expect(within(main).queryByText(/Versão 1\.0/)).toBeNull();
      for (const heading of [
        'Uso do aplicativo',
        'Gratuidade e ausência de anúncios e compras',
        'Dados e privacidade',
        'Propriedade intelectual',
        'Isenções e limitação de responsabilidade',
        'Alterações',
        'Contato',
      ]) {
        expect(within(main).getAllByRole('heading', { level: 2, name: heading }).length).toBeGreaterThanOrEqual(1);
      }
      const privacyLinks = within(main).getAllByRole('link', {
        name: new RegExp(`Política de Privacidade do ${nome}`),
      });
      expect(privacyLinks.length).toBeGreaterThanOrEqual(2);
      for (const privacyLink of privacyLinks) {
        expect(privacyLink).toHaveAttribute('href', `/${slug}/politica-de-privacidade`);
      }
    },
  );

  it.each(['/nao-existe', '/app-inexistente', '/mata-barata/pagina-inexistente'])(
    'renders the 404 state for %s with noindex and no app content',
    (path) => {
      renderAt(path);

      expect(document.title).toBe('Página não encontrada — Apps');
      expect(metaContent('robots')).toBe('noindex');
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.getByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument();
      expect(screen.getByText('O endereço que você abriu não existe neste portal.')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Ir para o início' })).toHaveAttribute('href', '/');
      const numeral = screen.getByText('404');
      expect(numeral).toHaveAttribute('aria-hidden', 'true');

      const main = screen.getByRole('main');
      expect(main).not.toHaveTextContent('Mata Barata é um jogo arcade');
      expect(main).not.toHaveTextContent('Clique para espantar');
      expect(main).not.toHaveTextContent('Recursos');
    },
  );

  it('accepts app routes with trailing slash inside the router', () => {
    renderAt('/mata-barata/');
    expect(screen.getByRole('heading', { level: 1, name: 'Mata Barata' })).toBeInTheDocument();
  });

  it('clears robots on navigation away from the 404 state', async () => {
    const user = userEvent.setup();
    renderAt('/nao-existe');
    expect(metaContent('robots')).toBe('noindex');

    await user.click(screen.getByRole('link', { name: 'Ir para o início' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Apps' })).toBeInTheDocument();
    expect(metaContent('robots')).toBeNull();
    expect(document.title).toBe('Apps — apps.allanbatista.com.br');
  });
});
