import { notFound } from 'next/navigation';
import StudioPage from '@/components/StudioPage';
import { guides, types } from '@/utils/qr-guides';
import { pageMetadata } from '@/utils/seo';

export const dynamicParams = false;
export function generateStaticParams() {
  return types.map((type) => ({ tipo: guides[type].slug }));
}
type Props = { params: Promise<{ tipo: string }> };

async function resolveType(params: Props['params']) {
  const { tipo } = await params;
  return types.find((t) => guides[t].slug === tipo) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await resolveType(params));
}
export default async function TypePage({ params }: Props) {
  return <StudioPage type={await resolveType(params)} />;
}
