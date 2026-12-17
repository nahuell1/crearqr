import type { MetadataRoute } from 'next';
import { SITE, types, guides } from '@/utils/qr-guides';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...types.map((t) => '/qr/' + guides[t].slug)].map((path) => ({ url: SITE + path }));
}
