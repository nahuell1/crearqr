import type { MetadataRoute } from 'next';
import { SITE } from '@/utils/qr-guides';
import { isPreview } from '@/utils/seo';

export default function robots(): MetadataRoute.Robots {
  return isPreview
    ? { rules: { userAgent: '*', disallow: '/' } }
    : { rules: { userAgent: '*', allow: '/' }, sitemap: SITE + '/sitemap.xml' };
}
