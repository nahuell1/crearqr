import { classic, templates } from '@/utils/qr-design';
import { createMatrix, renderQR } from '@/utils/qr-graphics';
import { SITE } from '@/utils/qr-guides';

export const dynamic = 'force-static';
export const dynamicParams = false;
const samples = templates.flatMap((template) => [
  {
    archivo: template.id + '-muestra.svg',
    style: { ...classic, ink: template.style.ink, paper: '#fff8ec' },
    payload: template.id === 'club' ? 'WIFI:T:nopass;S:Club Botanico;;' : SITE + '/qr/enlace',
  },
  { archivo: template.id + '-plantilla.svg', style: template.style, payload: SITE },
]);

export function generateStaticParams() {
  return samples.map(({ archivo }) => ({ archivo }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ archivo: string }> }) {
  const { archivo } = await params;
  const sample = samples.find((s) => s.archivo === archivo);
  if (!sample) return new Response(null, { status: 404 });
  return new Response(renderQR(createMatrix(sample.payload), sample.style).svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
