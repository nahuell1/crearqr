import { printContrast } from './qr-design.ts';

const preferredContrast = 4.5;

export function printAdvice(contrast: number) {
  const ratio = Math.max(contrast, 1 / contrast);
  if (ratio < preferredContrast) return 'low';
  return contrast < 1 ? 'inverted' : 'ok';
}

function mix(from: string, target: number, amount: number) {
  const channels = [1, 3, 5].map((offset) => {
    const start = parseInt(from.slice(offset, offset + 2), 16);
    return Math.round(start + (target - start) * amount)
      .toString(16)
      .padStart(2, '0');
  });
  return '#' + channels.join('');
}

export function suggestPrintColors(currentInk: string, currentPaper: string) {
  const inverse = printContrast(currentInk, currentPaper) < 1;
  const [ink, paper] = inverse ? [currentPaper, currentInk] : [currentInk, currentPaper];
  if (printContrast(ink, paper) >= preferredContrast) return { ink, paper };
  // Keep the paper or the ink unchanged whenever one adjustment is enough.
  for (let step = 1; step <= 20; step++) {
    const darker = mix(ink, 0, step / 20);
    if (printContrast(darker, paper) >= preferredContrast) return { ink: darker, paper };
    const lighter = mix(paper, 255, step / 20);
    if (printContrast(ink, lighter) >= preferredContrast) return { ink, paper: lighter };
  }
  return { ink: '#000000', paper: '#ffffff' };
}
