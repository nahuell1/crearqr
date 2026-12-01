import { templates } from '@/utils/qr-design';
import { templateExample } from '@/utils/qr-examples';
import { createMatrix, renderQR } from '@/utils/qr-graphics';

export const dynamic = 'force-static';
export const dynamicParams = false;

const samples = new Map(
  templates.flatMap((template) => [
    [template.id + '-plantilla.svg', template] as const,
    [template.id + '-muestra.svg', template] as const,
  ]),
);

export function generateStaticParams() {
  return Array.from(samples.keys(), (archivo) => ({ archivo }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ archivo: string }> }) {
  const { archivo } = await params;
  const template = samples.get(archivo);
  if (!template) return new Response(null, { status: 404 });
  const { payload } = templateExample(template);
  const matrix = createMatrix(payload, Boolean(template.style.logo));
  return new Response(renderQR(matrix, template.style).svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
}
