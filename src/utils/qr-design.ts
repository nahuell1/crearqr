import type { Drafts, EyeShape, Frame, ModuleShape, QRGeneratorType, QRStyle } from '../types/qr-types';

export type QRPalette = Pick<QRStyle, 'ink' | 'paper' | 'accent'> & { name: string };

const swatches = {
  tinta: { name: 'Tinta', ink: '#292324', paper: '#ffffff', accent: '#f19c77' },
  cafe: { name: 'Terracota', ink: '#48261e', paper: '#fffaf0', accent: '#f39c73' },
  lila: { name: 'Lila', ink: '#3d224c', paper: '#fbf7ff', accent: '#c3a6e4' },
  botanico: { name: 'Salvia', ink: '#183e31', paper: '#f7fff2', accent: '#afcda2' },
  cobalto: { name: 'Cobalto', ink: '#202e76', paper: '#f5f8ff', accent: '#a6bbff' },
  ocre: { name: 'Azafrán', ink: '#462914', paper: '#fff8e6', accent: '#f3c243' },
  carmin: { name: 'Carmín', ink: '#6e1226', paper: '#fff3ee', accent: '#ed9f9f' },
  laguna: { name: 'Laguna', ink: '#054653', paper: '#effbf9', accent: '#68cfbd' },
  musgo: { name: 'Musgo', ink: '#303d21', paper: '#f5f4d8', accent: '#c8d45b' },
  arcilla: { name: 'Arcilla', ink: '#512a28', paper: '#fbede4', accent: '#cc8371' },
  ultramar: { name: 'Ultramar', ink: '#192a57', paper: '#eef3ff', accent: '#ff9d63' },
  fucsia: { name: 'Risografía', ink: '#561948', paper: '#fff4d6', accent: '#f184ba' },
  grafito: { name: 'Grafito', ink: '#202528', paper: '#f2f3f3', accent: '#aeb8bd' },
  ciruela: { name: 'Ciruela', ink: '#4b223e', paper: '#fff4e8', accent: '#c7a17a' },
  bosque: { name: 'Pino', ink: '#173331', paper: '#f5f5e7', accent: '#d9b45a' },
  lapiz: { name: 'Plano azul', ink: '#123f65', paper: '#eff9ff', accent: '#7bb8df' },
  rosa: { name: 'Rosa viejo', ink: '#552e43', paper: '#fff3f7', accent: '#e1b1b9' },
  indigo: { name: 'Índigo', ink: '#232f66', paper: '#f7f8ff', accent: '#9eb4f0' },
  oliva: { name: 'Oliva', ink: '#484029', paper: '#fffceb', accent: '#bca46a' },
  carbon: { name: 'Alto contraste', ink: '#000000', paper: '#ffffff', accent: '#2d2d2d' },
} satisfies Record<string, QRPalette>;

export const palettes: readonly QRPalette[] = Object.values(swatches);

export const frameChoices = [
  { id: 'none', label: 'Sin marco' },
  { id: 'outline', label: 'Contorno' },
  { id: 'double', label: 'Doble línea' },
  { id: 'band', label: 'Banda' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'poster', label: 'Afiche' },
  { id: 'arch', label: 'Arco' },
  { id: 'stamp', label: 'Estampilla' },
  { id: 'label', label: 'Etiqueta' },
  { id: 'plaque', label: 'Placa' },
] as const satisfies ReadonlyArray<{ id: Frame; label: string }>;

export const moduleChoices = [
  { id: 'square', label: 'Cuadrados' },
  { id: 'rounded', label: 'Redondeados' },
  { id: 'dots', label: 'Puntos' },
  { id: 'fluid', label: 'Unidos' },
  { id: 'diamond', label: 'Rombos' },
  { id: 'leaf', label: 'Hojas' },
] as const satisfies ReadonlyArray<{ id: ModuleShape; label: string }>;

export const eyeChoices = [
  { id: 'auto', label: 'Automáticas' },
  { id: 'square', label: 'Cuadradas' },
  { id: 'soft', label: 'Suaves' },
  { id: 'round', label: 'Redondas' },
] as const satisfies ReadonlyArray<{ id: EyeShape; label: string }>;

export const hasFrameText = (frame: Frame) =>
  frame !== 'none' && frame !== 'outline' && frame !== 'double';

type DesignSettings = Pick<QRStyle, 'shape' | 'eyes' | 'frame' | 'title' | 'caption'>;

function design({ ink, paper, accent }: QRPalette, settings: DesignSettings): QRStyle {
  return { ink, paper, accent, ...settings, logo: '' };
}

export const classic = design(swatches.tinta, {
  shape: 'square',
  eyes: 'auto',
  frame: 'none',
  title: '',
  caption: 'Escaneame',
});

export type QRSample = { [K in QRGeneratorType]: { type: K; value: Drafts[K] } }[QRGeneratorType];
export const templateCategories = ['Comercios', 'Cultura', 'Encuentros', 'Servicios'] as const;
export type TemplateCategory = (typeof templateCategories)[number];

export interface QRTemplate {
  id: string;
  name: string;
  use: string;
  category: TemplateCategory;
  sample: QRSample;
  style: QRStyle;
}

export const templates: readonly QRTemplate[] = [
  {
    id: 'cafe',
    name: 'Café de barrio',
    use: 'Carta de cafetería',
    category: 'Comercios',
    sample: {
      type: 'text',
      value: {
        text: 'Café de barrio\nEspresso · $2.600\nCortado · $3.000\nCafé con leche y medialuna · $4.900',
      },
    },
    style: design(swatches.cafe, {
      frame: 'ticket',
      shape: 'rounded',
      eyes: 'soft',
      title: 'Café de barrio',
      caption: 'Ver la carta',
    }),
  },
  {
    id: 'estudio',
    name: 'Estudio Lila',
    use: 'Portfolio de diseño',
    category: 'Servicios',
    sample: { type: 'url', value: { url: 'https://example.com/#estudio-lila' } },
    style: design(swatches.lila, {
      frame: 'poster',
      shape: 'dots',
      eyes: 'round',
      title: 'Estudio\nLila',
      caption: 'Ver el portfolio',
    }),
  },
  {
    id: 'club',
    name: 'Club Botánico',
    use: 'Wi-Fi para visitas',
    category: 'Encuentros',
    sample: {
      type: 'wifi',
      value: { ssid: 'Club Botánico · Visitas', encryption: 'nopass', password: '', hidden: false },
    },
    style: design(swatches.botanico, {
      frame: 'arch',
      shape: 'leaf',
      eyes: 'soft',
      title: 'Club Botánico',
      caption: 'Wi-Fi de visitas',
    }),
  },
  {
    id: 'feria',
    name: 'Feria de oficios',
    use: 'Consultas por WhatsApp',
    category: 'Comercios',
    sample: {
      type: 'whatsapp',
      value: {
        phoneNumber: '+1 202 555 0137',
        message: '¡Hola! Quisiera consultar por un puesto en la feria.',
      },
    },
    style: design(swatches.ocre, {
      frame: 'label',
      shape: 'diamond',
      eyes: 'square',
      title: 'Feria de oficios',
      caption: 'Consultá por un puesto',
    }),
  },
  {
    id: 'discos',
    name: 'Lado B',
    use: 'Catálogo de disquería',
    category: 'Cultura',
    sample: { type: 'url', value: { url: 'https://example.com/#lado-b' } },
    style: design(swatches.carmin, {
      frame: 'stamp',
      shape: 'fluid',
      eyes: 'round',
      title: 'Lado B',
      caption: 'Catálogo de vinilos',
    }),
  },
  {
    id: 'mesa',
    name: 'Mesa larga',
    use: 'Confirmación de asistencia',
    category: 'Encuentros',
    sample: {
      type: 'email',
      value: { email: 'mesa@example.com', subject: 'Confirmo mi lugar', body: '¡Hola! Voy a la cena.' },
    },
    style: design(swatches.ciruela, {
      frame: 'plaque',
      shape: 'rounded',
      eyes: 'soft',
      title: 'Mesa larga',
      caption: 'Confirmá tu lugar',
    }),
  },
  {
    id: 'biblioteca',
    name: 'Biblioteca Abierta',
    use: 'Horarios de la sala',
    category: 'Cultura',
    sample: {
      type: 'text',
      value: {
        text: 'Sala de lectura\nLunes a viernes de 10 a 18. Sábados de 10 a 13.\nEntrada libre.',
      },
    },
    style: design(swatches.bosque, {
      frame: 'band',
      shape: 'square',
      eyes: 'square',
      title: 'Biblioteca Abierta',
      caption: 'Horarios de la sala',
    }),
  },
  {
    id: 'turnos',
    name: 'Turno por mensaje',
    use: 'Reserva por SMS',
    category: 'Servicios',
    sample: {
      type: 'sms',
      value: { phoneNumber: '+1 202 555 0146', message: 'Hola, quisiera reservar un turno.' },
    },
    style: design(swatches.lapiz, {
      frame: 'outline',
      shape: 'fluid',
      eyes: 'auto',
      title: '',
      caption: '',
    }),
  },
  {
    id: 'huespedes',
    name: 'Casa de huéspedes',
    use: 'Wi-Fi de cortesía',
    category: 'Servicios',
    sample: {
      type: 'wifi',
      value: { ssid: 'Casa · Huéspedes', encryption: 'nopass', password: '', hidden: false },
    },
    style: design(swatches.oliva, {
      frame: 'double',
      shape: 'diamond',
      eyes: 'soft',
      title: '',
      caption: '',
    }),
  },
  {
    id: 'radio',
    name: 'Frecuencia Sur',
    use: 'Grilla de la radio',
    category: 'Cultura',
    sample: {
      type: 'text',
      value: {
        text: 'Frecuencia Sur\n09 h · Discos de acá\n13 h · Sesión en vivo\n20 h · Lado nocturno',
      },
    },
    style: design(swatches.ultramar, {
      frame: 'poster',
      shape: 'square',
      eyes: 'square',
      title: 'Frecuencia\nSur',
      caption: 'Programación semanal',
    }),
  },
  {
    id: 'taller',
    name: 'Taller de impresión',
    use: 'Inscripción por email',
    category: 'Encuentros',
    sample: {
      type: 'email',
      value: {
        email: 'taller@example.com',
        subject: 'Taller de impresión',
        body: 'Quisiera anotarme en la próxima edición.',
      },
    },
    style: design(swatches.fucsia, {
      frame: 'ticket',
      shape: 'fluid',
      eyes: 'soft',
      title: 'Taller de\nimpresión',
      caption: 'Reservá tu lugar',
    }),
  },
  {
    id: 'tarjeta',
    name: 'Tarjeta mínima',
    use: 'Enlace personal',
    category: 'Servicios',
    sample: { type: 'url', value: { url: 'https://example.com/#contacto' } },
    style: design(swatches.grafito, {
      frame: 'none',
      shape: 'dots',
      eyes: 'auto',
      title: '',
      caption: '',
    }),
  },
  {
    id: 'horno',
    name: 'Horno de esquina',
    use: 'Pedidos de panadería',
    category: 'Comercios',
    sample: {
      type: 'whatsapp',
      value: { phoneNumber: '+1 202 555 0153', message: '¡Hola! ¿Qué panes tienen hoy?' },
    },
    style: design(swatches.arcilla, {
      frame: 'band',
      shape: 'leaf',
      eyes: 'round',
      title: 'Horno de esquina',
      caption: 'Hacé tu pedido',
    }),
  },
  {
    id: 'cine',
    name: 'Cine del patio',
    use: 'Programa de funciones',
    category: 'Cultura',
    sample: {
      type: 'text',
      value: {
        text: 'Cine del patio\nSábado 18 h · Cortos del barrio\nSábado 20 h · Charla con realizadores',
      },
    },
    style: design(swatches.laguna, {
      frame: 'label',
      shape: 'dots',
      eyes: 'square',
      title: 'Cine del patio',
      caption: 'Funciones del sábado',
    }),
  },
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
