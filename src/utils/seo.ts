import type { Metadata } from 'next';
import { SITE, guides } from './qr-guides';
import type { QRGeneratorType } from '../types/qr-types';

export const isPreview = process.env.VERCEL_ENV === 'preview';
export function pageMetadata(type?: QRGeneratorType): Metadata {
  const guide = type && guides[type];
  const path = guide ? '/qr/' + guide.slug : '/';
  const title = (guide?.title || 'Generador de códigos QR gratis y personalizados') + ' | CrearQR';
  const description =
    guide?.description ||
    'Creá códigos QR de enlaces, WhatsApp, Wi-Fi, texto, email y SMS. Personalizá colores, logo y marcos. Descargá en PNG o SVG gratis y sin registro.';
  const image = {
    url: SITE + '/og-image.jpg?v=2',
    width: 1200,
    height: 630,
    alt: 'CrearQR con las plantillas Café de barrio y Club Botánico',
  };
  return {
    title,
    description,
    alternates: { canonical: SITE + path },
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      siteName: 'CrearQR',
      title,
      description,
      url: SITE + path,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ ...image, url: SITE + '/twitter-image.jpg?v=2' }],
    },
  };
}
