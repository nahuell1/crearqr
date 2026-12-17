import { ART_WIDTH, type QRArtwork } from './qr-graphics';

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export async function readLogo(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) {
    throw new Error('Elegí una imagen PNG, JPG o WebP de hasta 3 MB.');
  }
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const canvas = document.createElement('canvas');
    const ratio = 192 / Math.max(image.naturalWidth, image.naturalHeight);
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } catch {
    throw new Error('No pudimos leer esa imagen. Probá con otro archivo.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportQR(art: QRArtwork, format: 'png' | 'svg', width: number): Promise<Blob> {
  if (format === 'svg') return new Blob([art.svg], { type: 'image/svg+xml;charset=utf-8' });
  const image = await loadImage(art.src);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * art.height) / ART_WIDTH);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Imagen no disponible');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG no disponible'))),
      'image/png',
    ),
  );
}

export function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
