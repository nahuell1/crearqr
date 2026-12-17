import type { QRStyle } from '../types/qr-types';
import { luminance } from './qr-design.ts';

export const ART_WIDTH = 320;
const W = ART_WIDTH;

type PrintFace = 'serif' | 'sans' | 'mono';
type PrintedFrame = Exclude<QRStyle['frame'], 'none' | 'outline' | 'double'>;

type TextSpec = {
  face: PrintFace;
  size: number;
  leading: number;
  left: number;
  right: number;
  align: 'start' | 'middle';
  bold?: boolean;
};

type FrameSpec = {
  inset: number;
  top: number;
  emptyHeaderHeight?: number;
  headingGap: number;
  footTop: number;
  footBottom: number;
  heading: TextSpec;
  label: TextSpec;
};

const serif = "Georgia,'Times New Roman',serif";
const sans = 'Arial,Helvetica,sans-serif';
const mono = "'Courier New',Courier,monospace";
const families = { serif, sans, mono };

const centerHeading: TextSpec = {
  face: 'serif',
  size: 26,
  leading: 33,
  left: 23,
  right: 23,
  align: 'middle',
};
const centerLabel: TextSpec = {
  face: 'sans',
  size: 19,
  leading: 25,
  left: 23,
  right: 23,
  align: 'middle',
  bold: true,
};

const frameSpecs: Record<PrintedFrame, FrameSpec> = {
  band: {
    inset: 12,
    top: 12,
    headingGap: 4,
    footTop: 11,
    footBottom: 13,
    heading: { ...centerHeading, face: 'sans', bold: true, size: 23, leading: 29 },
    label: centerLabel,
  },
  ticket: {
    inset: 16,
    top: 21,
    headingGap: 10,
    footTop: 15,
    footBottom: 19,
    heading: {
      ...centerHeading,
      left: 23,
      right: 24,
      size: 28,
      leading: 36,
      align: 'start',
      bold: true,
    },
    label: { ...centerLabel, face: 'mono', left: 49, right: 24, size: 16, leading: 22, align: 'start' },
  },
  poster: {
    inset: 22,
    top: 25,
    headingGap: 15,
    footTop: 12,
    footBottom: 18,
    heading: {
      ...centerHeading,
      left: 22,
      right: 22,
      size: 40,
      leading: 47,
      align: 'start',
      bold: true,
    },
    label: { ...centerLabel, left: 23, right: 23, size: 17, leading: 24, align: 'start' },
  },
  arch: {
    inset: 23,
    top: 48,
    emptyHeaderHeight: 82,
    headingGap: 6,
    footTop: 12,
    footBottom: 22,
    heading: { ...centerHeading, left: 45, right: 45, size: 31, leading: 37 },
    label: { ...centerLabel, face: 'serif', size: 19, leading: 25, bold: false },
  },
  stamp: {
    inset: 24,
    top: 26,
    headingGap: 10,
    footTop: 7,
    footBottom: 26,
    heading: { ...centerHeading, left: 32, right: 32, size: 28, leading: 35, bold: true },
    label: { ...centerLabel, face: 'mono', size: 15, leading: 21, left: 31, right: 31 },
  },
  label: {
    inset: 16,
    top: 15,
    emptyHeaderHeight: 41,
    headingGap: 10,
    footTop: 11,
    footBottom: 15,
    heading: {
      ...centerHeading,
      face: 'sans',
      left: 44,
      right: 26,
      size: 24,
      leading: 30,
      align: 'start',
      bold: true,
    },
    label: { ...centerLabel, size: 18, leading: 23, left: 25, right: 25, align: 'start' },
  },
  plaque: {
    inset: 23,
    top: 25,
    headingGap: 12,
    footTop: 10,
    footBottom: 23,
    heading: { ...centerHeading, left: 30, right: 30, size: 28, leading: 34 },
    label: { ...centerLabel, face: 'serif', size: 18, leading: 25, left: 32, right: 32, bold: false },
  },
};

function cleanText(value: string) {
  return value.replace(/[^\u{9}\u{a}\u{d}\u{20}-\u{d7ff}\u{e000}-\u{fffd}\u{10000}-\u{10ffff}]/gu, '');
}

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// SVG images must also wrap correctly outside the website. Measuring deterministic,
// conservative advances keeps server, editor and exported SVG in agreement.
const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('es', { granularity: 'grapheme' })
    : undefined;

function graphemes(value: string) {
  if (segmenter) return Array.from(segmenter.segment(value), (item) => item.segment);
  const groups: string[] = [];
  let previousJoined = false;
  let unpairedFlag = false;
  for (const character of value) {
    const flagLetter = /\p{Regional_Indicator}/u.test(character);
    const extension = /\p{Mark}|\p{Emoji_Modifier}|[\u200d\u{e0020}-\u{e007f}]/u.test(character);
    if (groups.length && (extension || previousJoined || (flagLetter && unpairedFlag))) {
      groups[groups.length - 1] += character;
    } else {
      groups.push(character);
    }
    previousJoined = character === '\u200d';
    unpairedFlag = flagLetter && !unpairedFlag;
  }
  return groups;
}

function advance(glyph: string, face: PrintFace): number {
  const base = glyph.normalize('NFD').replace(/\p{Mark}/gu, '');
  if (!base) return 0;
  if (
    /\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Script=Han}|\p{Script=Hangul}|\p{Script=Hiragana}|\p{Script=Katakana}/u.test(
      base,
    )
  )
    return 1.14;
  if (face === 'mono' && /^[\u0020-\u00ff]+$/u.test(base)) return 0.65;
  if (base === ' ') return 0.32;
  if (/^[ilI.,:;'|!¡’]$/u.test(base)) return 0.42;
  if (/^[frtj()[\]{}]$/u.test(base)) return 0.5;
  if (/^[mwMW@%&]$/u.test(base)) return 1.06;
  if (/^[A-Z]$/u.test(base)) return 0.82;
  if (/^[a-z0-9_+=/\\?-]$/u.test(base)) return 0.67;
  return 1.15;
}

function wrapText(raw: string, spec: TextSpec) {
  const value = cleanText(raw ?? '').replace(/\r\n?/g, '\n');
  if (!value.trim()) return [];
  const limit = (W - spec.left - spec.right - 4) / spec.size;
  const space = advance(' ', spec.face);
  const lines: string[] = [];

  for (const paragraph of value.split('\n')) {
    let current = '';
    let width = 0;
    for (const word of paragraph.trim().split(/\s+/u)) {
      if (!word) continue;
      const glyphs = graphemes(word);
      const advances = glyphs.map((glyph) => advance(glyph, spec.face));
      const wordWidth = advances.reduce((sum, amount) => sum + amount, 0);
      if (current && width + space + wordWidth <= limit) {
        current += ' ' + word;
        width += space + wordWidth;
        continue;
      }
      if (current) lines.push(current);
      current = '';
      width = 0;
      for (let i = 0; i < glyphs.length; i++) {
        if (current && width + advances[i] > limit) {
          lines.push(current);
          current = '';
          width = 0;
        }
        current += glyphs[i];
        width += advances[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function lettering(
  part: 'title' | 'caption',
  lines: string[],
  spec: TextSpec,
  top: number,
  color: string,
) {
  if (!lines.length) return '';
  const x = spec.align === 'start' ? spec.left : (W + spec.left - spec.right) / 2;
  const spans = lines.map(
    (line, i) => `<tspan x="${x}" y="${top + spec.size + i * spec.leading}">${escapeXml(line)}</tspan>`,
  );
  return `<text id="${part}" fill="${color}" font-family="${families[spec.face]}" font-size="${spec.size}" font-weight="${spec.bold ? 700 : 400}" text-anchor="${spec.align}">${spans.join('')}</text>`;
}

function onAccent({ ink, paper, accent }: QRStyle) {
  const l = luminance(accent);
  for (const option of [ink, paper, '#131313', '#ffffff']) {
    const other = luminance(option);
    if ((Math.max(l, other) + 0.05) / (Math.min(l, other) + 0.05) >= 4.5) return option;
  }
  return '#000000';
}

function stampPath(height: number) {
  const stepX = (W - 4) / 20;
  const countY = Math.round((height - 4) / stepX);
  const stepY = (height - 4) / countY;
  const horizontal = (step: number, depth: number) => `q${step / 2} ${depth} ${step} 0`;
  const vertical = (step: number, depth: number) => `q${depth} ${step / 2} 0 ${step}`;
  return `M2 2${horizontal(stepX, 6).repeat(20)}${vertical(stepY, -6).repeat(countY)}${horizontal(-stepX, -6).repeat(20)}${vertical(-stepY, 6).repeat(countY)}z`;
}

function frameArtwork(frame: PrintedFrame, style: QRStyle, height: number, divider: number) {
  const { ink, paper, accent } = style;
  switch (frame) {
    case 'band':
      return `<rect x="2" y="2" width="316" height="${height - 4}" rx="13" fill="${paper}" stroke="${ink}" stroke-width="3"/>
        <path d="M3 ${divider}h314v${height - divider - 15}q0 12-12 12H15q-12 0-12-12z" fill="${accent}"/>`;
    case 'ticket': {
      const cut = divider + 1;
      return `<path d="M9 2h302q7 0 7 7V${cut - 8}a8 8 0 0 0 0 16V${height - 9}q0 7-7 7H9q-7 0-7-7V${cut + 8}a8 8 0 0 0 0-16V9q0-7 7-7z" fill="${paper}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M9 3h302q6 0 6 6v2H3V9q0-6 6-6z" fill="${accent}"/>
        <path d="M15 ${cut}h290" stroke="${ink}" stroke-dasharray="4 5" stroke-width="1.5"/>
        <path d="M17 ${cut + 12}h4v${Math.max(9, height - cut - 25)}h-4zm7 0h2v${Math.max(9, height - cut - 25)}h-2zm5 0h5v${Math.max(9, height - cut - 25)}h-5zm8 0h2v${Math.max(9, height - cut - 25)}h-2z" fill="${ink}"/>`;
    }
    case 'poster':
      return `<rect width="320" height="${height}" fill="${accent}"/><path d="M22 13h276" stroke="${onAccent(style)}" stroke-width="2"/>`;
    case 'arch':
      return `<path d="M3 ${height - 2}V112C3 48 69 2 160 2s157 46 157 110v${height - 114}z" fill="${accent}" stroke="${ink}" stroke-width="2"/>
        <path d="M11 ${height - 10}V113C11 56 73 11 160 11s149 45 149 102v${height - 123}z" fill="${paper}" stroke="${ink}" stroke-width="1.2"/>
        <path d="M134 ${divider + 5}h52" stroke="${ink}" stroke-width="1.2"/>`;
    case 'stamp':
      return `<path d="${stampPath(height)}" fill="${accent}" stroke="${ink}" stroke-width="1.1"/>
        <rect x="12" y="12" width="296" height="${height - 24}" fill="${paper}" stroke="${ink}" stroke-width="1.5"/>
        <path d="M25 ${divider + 2}h270" stroke="${ink}" stroke-width="1" stroke-dasharray="2 3"/>`;
    case 'label':
      return `<path d="M20 2h284l14 14v${height - 32}l-14 14H17L2 ${height - 17}V20z" fill="${paper}" stroke="${ink}" stroke-width="2"/>
        <path d="M3 ${divider}h314v${height - divider - 17}l-14 14H17L3 ${height - 17}z" fill="${accent}"/>
        <circle cx="24" cy="28" r="6" stroke="${ink}" stroke-width="1.6" fill="${accent}"/>`;
    case 'plaque': {
      const screws = [
        [13, 13],
        [307, 13],
        [13, height - 13],
        [307, height - 13],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="${accent}"/>`)
        .join('');
      return `<rect x="1" y="1" width="318" height="${height - 2}" rx="13" fill="${ink}"/>
        <rect x="7" y="7" width="306" height="${height - 14}" rx="9" fill="none" stroke="${accent}"/>
        ${screws}`;
    }
  }
}

export function layoutFrame(style: QRStyle) {
  const { frame, ink, paper, accent } = style;
  if (frame === 'none' || frame === 'outline' || frame === 'double') {
    const qrX = frame === 'none' ? 0 : frame === 'outline' ? 10 : 17;
    let background = '';
    if (frame === 'outline') {
      background = `<rect x="2" y="2" width="316" height="316" rx="13" fill="${paper}" stroke="${ink}" stroke-width="2.5"/><rect x="5" y="5" width="310" height="310" rx="10" fill="none" stroke="${accent}" stroke-width="3"/>`;
    } else if (frame === 'double') {
      background = `<rect x="2" y="2" width="316" height="316" fill="${accent}" stroke="${ink}" stroke-width="3"/><rect x="9" y="9" width="302" height="302" fill="${paper}" stroke="${ink}" stroke-width="2"/><rect x="13" y="13" width="294" height="294" fill="none" stroke="${ink}"/>`;
    }
    return { qrX, qrY: qrX, qrSide: W - 2 * qrX, height: W, background, lettering: '' };
  }

  const spec = frameSpecs[frame];
  const title = wrapText(style.title, spec.heading);
  const caption = wrapText(style.caption, spec.label);
  const qrX = spec.inset;
  const qrY = title.length
    ? spec.top + title.length * spec.heading.leading + spec.headingGap
    : (spec.emptyHeaderHeight ?? spec.top);
  const qrSide = W - 2 * qrX;
  const divider = qrY + qrSide + (frame === 'ticket' ? 8 : 0);
  const labelY = divider + spec.footTop;
  const height = labelY + caption.length * spec.label.leading + spec.footBottom;
  const headingInk = frame === 'poster' ? onAccent(style) : frame === 'plaque' ? paper : ink;
  const labelInk = ['band', 'label', 'poster'].includes(frame)
    ? onAccent(style)
    : frame === 'plaque'
      ? paper
      : ink;

  return {
    qrX,
    qrY,
    qrSide,
    height,
    background: frameArtwork(frame, style, height, divider),
    lettering:
      lettering('title', title, spec.heading, spec.top, headingInk) +
      lettering('caption', caption, spec.label, labelY, labelInk),
  };
}
