import type { QRStyle } from '../types/qr-types';

export const classic: QRStyle = {
  ink: '#292324',
  paper: '#ffffff',
  accent: '#f19c77',
  shape: 'square',
  frame: 'none',
  caption: 'Escaneame',
  logo: '',
};

export const templates = [
  {
    id: 'cafe',
    name: 'Café de barrio',
    use: 'Menús y cartas',
    theme: 'mandarina',
    style: {
      ...classic,
      ink: '#48261e',
      paper: '#fffaf0',
      accent: '#f39c73',
      frame: 'band',
      shape: 'rounded',
      caption: 'Ver la carta',
    },
  },
  {
    id: 'estudio',
    name: 'Estudio Lila',
    use: 'Portfolios y redes',
    theme: 'lila',
    style: {
      ...classic,
      ink: '#3d224c',
      paper: '#fbf7ff',
      accent: '#c3a6e4',
      frame: 'ticket',
      shape: 'dots',
      caption: 'Mi portfolio',
    },
  },
  {
    id: 'club',
    name: 'Club Botánico',
    use: 'Wi-Fi para visitas',
    theme: 'menta',
    style: {
      ...classic,
      ink: '#183e31',
      paper: '#f7fff2',
      accent: '#afcda2',
      frame: 'band',
      shape: 'square',
      caption: 'Conectate al Wi-Fi',
    },
  },
] as const satisfies ReadonlyArray<{
  id: string;
  name: string;
  use: string;
  theme: string;
  style: QRStyle;
}>;

export const palettes = [
  { name: 'Tinta', ink: classic.ink, paper: classic.paper, accent: classic.accent },
  ...templates.map(({ name, style: { ink, paper, accent } }) => ({ name, ink, paper, accent })),
  { name: 'Índigo', ink: '#232f66', paper: '#f7f8ff', accent: '#9eb4f0' },
];

export function luminance(hex: string) {
  const channels = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function printContrast(ink: string, paper: string) {
  return (luminance(paper) + 0.05) / (luminance(ink) + 0.05);
}
