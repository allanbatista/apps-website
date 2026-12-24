export interface Accent {
  accent: string;
  accentHover: string;
  accentAlt?: string;
  accentAltHover?: string;
}

export const ACCENTS: Record<'verde' | 'coral' | 'ciano' | 'roxo', Accent> = {
  verde: {
    accent: '#83C32F',
    accentHover: '#9BD13A',
  },
  coral: {
    accent: '#E85D4A',
    accentHover: '#FF7C68',
    accentAlt: '#0E9F90',
    accentAltHover: '#2ED3BC',
  },
  ciano: {
    accent: '#26C6DA',
    accentHover: '#4DD0E1',
    accentAlt: '#F5C542',
    accentAltHover: '#FFD666',
  },
  roxo: {
    accent: '#A78BFA',
    accentHover: '#C4B5FD',
  },
};
