import QRCode from 'qrcode';
import type { BitMatrix } from 'qrcode';
import type { QRStyle } from '../types/qr-types';
import { ART_WIDTH, layoutFrame } from './qr-layout.ts';

export { ART_WIDTH };

export function createMatrix(value: string, withLogo = false) {
  return QRCode.create(value, { errorCorrectionLevel: withLogo ? 'H' : 'M' }).modules;
}

type Landmark = { x: number; y: number; size: 5 | 7 };
type Eye = Exclude<QRStyle['eyes'], 'auto'>;
const automaticEye: Record<QRStyle['shape'], Eye> = {
  square: 'square',
  rounded: 'soft',
  dots: 'round',
  fluid: 'soft',
  diamond: 'soft',
  leaf: 'soft',
};

function landmarksFor(size: number) {
  const last = size - 7;
  const landmarks: Landmark[] = [
    { x: 0, y: 0, size: 7 },
    { x: last, y: 0, size: 7 },
    { x: 0, y: last, size: 7 },
  ];
  if (size === 21) return landmarks;
  // Alignment centers follow the QR version grid. Version 32 has its own interval.
  const count = Math.floor((size - 17) / 28) + 2;
  const step = size === 145 ? 26 : Math.ceil((size - 13) / (2 * count - 2)) * 2;
  const centers = [6, ...Array.from({ length: count - 1 }, (_, i) => last - step * (count - 2 - i))];
  for (const y of centers) {
    for (const x of centers) {
      if ((x === 6 && (y === 6 || y === last)) || (y === 6 && x === last)) continue;
      landmarks.push({ x: x - 2, y: y - 2, size: 5 });
    }
  }
  return landmarks;
}

function landmarkMask(size: number, landmarks: Landmark[]) {
  const mask = new Uint8Array(size * size);
  for (const { x, y, size: width } of landmarks) {
    for (let row = y; row < y + width; row++) mask.fill(1, row * size + x, row * size + x + width);
  }
  return mask;
}

const tilePaths = {
  rounded:
    'm.32 .025h.36q.295 0 .295 .295v.36q0 .295-.295 .295h-.36q-.295 0-.295-.295v-.36q0-.295 .295-.295z',
  dots: 'm.5 .025a.475.475 0 1 1 0 .95a.475.475 0 1 1 0-.95z',
  diamond: 'm.4 .015h.2l.385 .385v.2l-.385 .385h-.2l-.385-.385v-.2z',
  leaf: 'm.025 .025h.43q.52 0 .52 .52v.43h-.43q-.52 0-.52-.52z',
} as const;

// The fluid shape joins edge neighbours. Exposed corners curve while shared edges
// meet exactly, including the ends and elbows of strokes.
const fluidTiles = Array.from({ length: 16 }, (_, neighbours) => {
  const top = neighbours & 1,
    right = neighbours & 2,
    bottom = neighbours & 4,
    left = neighbours & 8;
  const tl = !top && !left,
    tr = !top && !right,
    br = !bottom && !right,
    bl = !bottom && !left;
  const edge = (a: boolean, b: boolean) => (a && b ? '.08' : a || b ? '.54' : '1');
  return `m${tl ? '.46' : '0'} 0h${edge(tl, tr)}${tr ? 'q.46 0 .46 .46' : ''}v${edge(tr, br)}${br ? 'q0 .46-.46 .46' : ''}h-${edge(br, bl)}${bl ? 'q-.46 0-.46-.46' : ''}v-${edge(bl, tl)}${tl ? 'q0-.46 .46-.46' : ''}z`;
});

function modulePaths(matrix: BitMatrix, shape: QRStyle['shape'], mask: Uint8Array) {
  const paths: string[] = [];
  const n = matrix.size;
  const dark = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < n && y < n && !mask[y * n + x] && matrix.get(y, x);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!dark(x, y)) continue;
      if (shape === 'square') {
        const start = x;
        while (dark(x + 1, y)) x++;
        const length = x - start + 1;
        paths.push(`M${start} ${y}h${length}v1h-${length}z`);
      } else {
        let tile;
        if (shape === 'fluid') {
          const neighbours =
            (dark(x, y - 1) ? 1 : 0) |
            (dark(x + 1, y) ? 2 : 0) |
            (dark(x, y + 1) ? 4 : 0) |
            (dark(x - 1, y) ? 8 : 0);
          tile = fluidTiles[neighbours];
        } else {
          tile = tilePaths[shape];
        }
        paths.push(`M${x} ${y}${tile}`);
      }
    }
  }
  const crisp = shape === 'square' ? ' shape-rendering="crispEdges"' : '';
  return `<path id="modules"${crisp} d="${paths.join('')}"/>`;
}

type Geometry = {
  shape: QRStyle['shape'];
  landmarks: Landmark[];
  modules: string;
  encodedModules: string;
};
const lastGeometry = new WeakMap<BitMatrix, Geometry>();

function geometryFor(matrix: BitMatrix, shape: QRStyle['shape']) {
  const previous = lastGeometry.get(matrix);
  if (previous?.shape === shape) return previous;
  const landmarks = previous?.landmarks ?? landmarksFor(matrix.size);
  const modules = modulePaths(matrix, shape, landmarkMask(matrix.size, landmarks));
  const geometry = { shape, landmarks, modules, encodedModules: encodeURIComponent(modules) };
  lastGeometry.set(matrix, geometry);
  return geometry;
}

function mark({ x, y, size }: Landmark, eye: Eye, paper: string) {
  const rings = [size, size - 2, size - 4].map((width, offset) => {
    // Keep the corner centers of the smaller 5×5 alignment pattern intact.
    const round = size === 5 ? Math.min(1.45, width / 2) : width / 2;
    const radius = eye === 'square' ? 0 : eye === 'round' ? round : width * 0.22;
    const light = offset === 1 ? ` fill="${paper}"` : '';
    return `<rect x="${x + offset}" y="${y + offset}" width="${width}" height="${width}" rx="${+radius.toFixed(2)}"${light}/>`;
  });
  return rings.join('');
}

function logoMarkup(matrix: BitMatrix, style: QRStyle) {
  if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(style.logo)) return '';
  // Keep the original registration cells untouched, even when an alignment
  // pattern is right in the middle of a high-version symbol.
  const size = matrix.size;
  const ideal = Math.min(17, Math.max(3, Math.floor(size * 0.16) | 1));
  function free(x: number, y: number, cells: number) {
    if (x < 0 || y < 0 || x + cells > size || y + cells > size) return false;
    for (let row = y; row < y + cells; row++) {
      for (let col = x; col < x + cells; col++) if (matrix.isReserved(row, col)) return false;
    }
    return true;
  }
  for (let cells = ideal; cells >= 3; cells -= 2) {
    const middle = (size - cells) / 2;
    let region: [number, number] | undefined;
    if (free(middle, middle, cells)) region = [middle, middle];
    for (let shift = 1; !region && shift <= Math.ceil(cells / 2) + 3; shift++) {
      const offsets = [
        [0, shift],
        [0, -shift],
        [shift, 0],
        [-shift, 0],
      ];
      for (const [dx, dy] of offsets) {
        if (free(middle + dx, middle + dy, cells)) {
          region = [middle + dx, middle + dy];
          break;
        }
      }
    }
    if (!region) continue;
    const [x, y] = region;
    const pad = +(cells * 0.12).toFixed(2);
    return `<g id="logo"><rect x="${x}" y="${y}" width="${cells}" height="${cells}" rx="${pad}" fill="${style.paper}"/><image x="${x + pad}" y="${y + pad}" width="${cells - 2 * pad}" height="${cells - 2 * pad}" href="${style.logo}"/></g>`;
  }
  return '';
}

export function renderQR(matrix: BitMatrix, style: QRStyle) {
  const { qrX, qrY, qrSide, height, background, lettering } = layoutFrame(style);
  const scale = qrSide / (matrix.size + 8);
  const originX = qrX + 4 * scale;
  const originY = qrY + 4 * scale;
  const { landmarks, modules, encodedModules } = geometryFor(matrix, style.shape);
  const eye = style.eyes && style.eyes !== 'auto' ? style.eyes : automaticEye[style.shape];
  const eyes = landmarks.map((item) => mark(item, eye, style.paper)).join('');
  const opening = `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_WIDTH}" height="${height}" viewBox="0 0 ${ART_WIDTH} ${height}">${background}<rect id="quiet-zone" x="${qrX}" y="${qrY}" width="${qrSide}" height="${qrSide}" fill="${style.paper}"/><g id="qr-code" fill="${style.ink}" transform="translate(${originX} ${originY}) scale(${scale})">`;
  const ending = `<g id="landmarks">${eyes}</g>${logoMarkup(matrix, style)}</g>${lettering}</svg>`;
  return {
    svg: opening + modules + ending,
    height,
    src:
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(opening) +
      encodedModules +
      encodeURIComponent(ending),
  };
}

export type QRArtwork = ReturnType<typeof renderQR>;
