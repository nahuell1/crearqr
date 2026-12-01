import QRCode from 'qrcode';
import type { BitMatrix } from 'qrcode';
import type { QRStyle } from '../types/qr-types';
import { luminance } from './qr-design';

export const ART_WIDTH = 320;

export function createMatrix(value: string, withLogo = false) {
  return QRCode.create(value, { errorCorrectionLevel: withLogo ? 'H' : 'M' }).modules;
}

function escapeXml(value: string) {
  return value
    .replace(/[^\u{9}\u{A}\u{D}\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function modulePaths(matrix: BitMatrix, shape: QRStyle['shape']) {
  const squares: string[] = [];
  const styled: string[] = [];
  const n = matrix.size;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!matrix.get(y, x)) continue;
      if (shape === 'square' || matrix.isReserved(y, x)) {
        const start = x;
        while (x + 1 < n && matrix.get(y, x + 1) && (shape === 'square' || matrix.isReserved(y, x + 1)))
          x++;
        const width = x - start + 1;
        squares.push(`M${start} ${y}h${width}v1h-${width}z`);
      } else if (shape === 'dots') {
        styled.push(`M${x + 0.5} ${y + 0.035}a.465.465 0 1 1 0 .93a.465.465 0 1 1 0-.93z`);
      } else {
        styled.push(
          `M${x + 0.21} ${y}h.58q.21 0 .21.21v.58q0 .21-.21.21h-.58q-.21 0-.21-.21v-.58q0-.21.21-.21z`,
        );
      }
    }
  }
  return `<path shape-rendering="crispEdges" d="${squares.join('')}"/><path d="${styled.join('')}"/>`;
}

function logoMarkup(matrix: BitMatrix, style: QRStyle, origin: number, scale: number) {
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(style.logo)) return '';
  const center = ART_WIDTH / 2;
  const cells = Math.max(3, Math.floor(matrix.size * 0.16) | 1);
  const width = cells * scale;
  const start = center - width / 2;
  const pad = width * 0.13;
  // A centered logo can overlap an alignment pattern on larger versions.
  const protectedCells: string[] = [];
  const first = (matrix.size - cells) / 2;
  for (let y = first; y < first + cells; y++) {
    for (let x = first; x < first + cells; x++) {
      if (matrix.isReserved(y, x))
        protectedCells.push(
          `<rect x="${x}" y="${y}" width="1" height="1" fill="${matrix.get(y, x) ? style.ink : style.paper}"/>`,
        );
    }
  }
  return `<rect x="${start}" y="${start}" width="${width}" height="${width}" rx="${pad}" fill="${style.paper}"/>
    <image x="${start + pad}" y="${start + pad}" width="${width - 2 * pad}" height="${width - 2 * pad}" href="${style.logo}"/>
    <g shape-rendering="crispEdges" transform="translate(${origin} ${origin}) scale(${scale})">${protectedCells.join('')}</g>`;
}

export function renderQR(matrix: BitMatrix, style: QRStyle) {
  const { frame, ink, accent, paper } = style;
  const captionFrame = frame === 'band' || frame === 'ticket';
  const height = captionFrame ? 378 : ART_WIDTH;
  const inset = frame === 'none' ? 0 : 12;
  const scale = (ART_WIDTH - 2 * inset) / (matrix.size + 8);
  const origin = inset + 4 * scale;
  const border =
    frame === 'none'
      ? ''
      : `<rect x="3" y="3" width="314" height="${height - 6}" rx="8" fill="none" stroke="${ink}" stroke-width="3"/>`;
  const label = style.caption.trim();
  const captionInk = luminance(accent) > 0.179 ? '#171417' : '#ffffff';
  const size = Math.min(26, 278 / Math.max(1, Array.from(label).length * 0.76));
  let footer = '';
  if (captionFrame) {
    const isTicket = frame === 'ticket';
    const band = isTicket
      ? `<path d="M9 315h302" stroke="${ink}" stroke-width="2" stroke-dasharray="6 5"/><path d="M15 329h6v31h-6zm9 0h2v31h-2zm4 0h4v31h-4zm6 0h2v31h-2z" fill="${ink}"/>`
      : `<path d="M5 314h310v52q0 7-7 7H12q-7 0-7-7z" fill="${accent}"/>`;
    const x = isTicket ? 172 : 160;
    const fit = isTicket ? 244 : 287;
    const fitText =
      Array.from(label).length * size > fit
        ? ` textLength="${Math.min(fit, Array.from(label).length * size * 0.69)}" lengthAdjust="spacingAndGlyphs"`
        : '';
    footer =
      band +
      `<text x="${x}" y="345" text-anchor="middle" dominant-baseline="central" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${size}" fill="${isTicket ? ink : captionInk}"${fitText}>${escapeXml(label)}</text>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_WIDTH}" height="${height}" viewBox="0 0 ${ART_WIDTH} ${height}"><rect width="100%" height="100%" fill="${paper}"/>${border}<g fill="${ink}" transform="translate(${origin} ${origin}) scale(${scale})">${modulePaths(matrix, style.shape)}</g>${logoMarkup(matrix, style, origin, scale)}${footer}</svg>`;
  return { svg, height, src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) };
}

export type QRArtwork = ReturnType<typeof renderQR>;
