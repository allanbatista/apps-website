import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { App } from '@/data/apps';
import { apps } from '@/data/apps';
import { AppCard } from './AppCard';

const fixtureSemFaixaEtaria: App = {
  slug: 'app-exemplo' as App['slug'],
  nome: 'App Exemplo',
  grupo: 'utilitarios',
  resumo: 'Um app de exemplo para o portal.',
  segmento: 'Utilitário',
  descricao: 'Registro de exemplo sem classificação etária.',
  recursos: ['Recurso um', 'Recurso dois', 'Recurso três'],
  plataforma: 'Web',
  icone: '/apps/app-exemplo.png',
  altImagem: 'Imagem do App Exemplo',
  destaque: 'verde',
};

function renderCard(app: App) {
  return render(
    <MemoryRouter>
      <AppCard app={app} />
    </MemoryRouter>,
  );
}

describe('AppCard', () => {
  it('renders generic badges and no age range when faixaEtaria is absent (AC2.3)', () => {
    const { container } = renderCard(fixtureSemFaixaEtaria);

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/app-exemplo');
    expect(link).toHaveAttribute('aria-labelledby');
    expect(link).toHaveAttribute('aria-describedby');

    const badges = Array.from(container.querySelectorAll('[data-slot="badge"]')).map(
      (badge) => badge.textContent,
    );
    expect(badges).toEqual(['Utilitário', 'Web']);

    expect(screen.getByRole('heading', { level: 3, name: 'App Exemplo' })).toBeInTheDocument();
    expect(screen.getByText('Ver app')).toBeInTheDocument();
    expect(screen.getByAltText('Imagem do App Exemplo')).toBeInTheDocument();

    expect(container.textContent).not.toMatch(/faixa|anos|undefined|null/i);
    expect(container.querySelectorAll('[data-slot="badge"]')).toHaveLength(2);

    const describedBy = link.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(document.getElementById(describedBy!)).toHaveTextContent(
      'Um app de exemplo para o portal.',
    );
  });

  it('renders segmento, plataforma and faixaEtaria from the record when present', () => {
    const { container } = renderCard(apps[0]);
    const badges = Array.from(container.querySelectorAll('[data-slot="badge"]')).map(
      (badge) => badge.textContent,
    );
    expect(badges).toEqual(['Jogo arcade', 'Android', '6 a 12 anos']);
    expect(container.querySelector('a')).toHaveAttribute('data-destaque', 'verde');
    expect(container.textContent).not.toMatch(/Baixar|Download|play\.google\.com/);
    expect(container.querySelector('a[href*="github.com"]')).toBeNull();
  });
});
