import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Reveal } from './Reveal';

const originalIntersectionObserver = globalThis.IntersectionObserver;
const originalMatchMedia = window.matchMedia;

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  elements: Element[] = [];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }

  observe(element: Element) {
    this.elements.push(element);
  }

  disconnect() {
    this.elements = [];
  }

  trigger(isIntersecting: boolean) {
    this.callback(
      this.elements.map(
        (target) => ({ isIntersecting, target }) as IntersectionObserverEntry,
      ),
      this as unknown as IntersectionObserver,
    );
  }
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  globalThis.IntersectionObserver =
    MockIntersectionObserver as unknown as typeof IntersectionObserver;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  globalThis.IntersectionObserver = originalIntersectionObserver;
  window.matchMedia = originalMatchMedia;
});

describe('Reveal', () => {
  it('starts hidden for motion and reveals only when intersecting', () => {
    render(
      <Reveal>
        <p>Conteúdo</p>
      </Reveal>,
    );
    const wrapper = screen.getByText('Conteúdo').parentElement!;
    expect(wrapper).toHaveClass('reveal');
    expect(wrapper).not.toHaveClass('is-visible');

    act(() => {
      MockIntersectionObserver.instances[0]!.trigger(true);
    });

    expect(wrapper).toHaveClass('reveal', 'is-visible');
    expect(wrapper).not.toHaveStyle({ opacity: '0' });
  });

  it('shows immediately when reduced motion is requested', () => {
    window.matchMedia = ((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    render(
      <Reveal>
        <p>Conteúdo</p>
      </Reveal>,
    );

    expect(screen.getByText('Conteúdo').parentElement).toHaveClass('reveal', 'is-visible');
  });

  it('shows immediately when IntersectionObserver is unavailable', () => {
    globalThis.IntersectionObserver =
      undefined as unknown as typeof IntersectionObserver;

    render(
      <Reveal>
        <p>Conteúdo</p>
      </Reveal>,
    );

    expect(screen.getByText('Conteúdo').parentElement).toHaveClass('reveal', 'is-visible');
  });
});
