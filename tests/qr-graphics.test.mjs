import assert from 'node:assert/strict';
import test from 'node:test';
import { classic, frameChoices, hasFrameText, moduleChoices } from '../src/utils/qr-design.ts';
import { ART_WIDTH, createMatrix, renderQR } from '../src/utils/qr-graphics.ts';

const framesWithText = frameChoices.filter(({ id }) => hasFrameText(id));
const sample = createMatrix('https://example.org/visitas');
function attr(tag, name) {
  const match = tag.match(new RegExp(' ' + name + '="([^"]*)"'));
  assert.ok(match, name + ' en ' + tag);
  return Number(match[1]);
}

function spans(svg, id) {
  const text = svg.match(new RegExp('<text id="' + id + '"[^>]*>([\\s\\S]*?)</text>'));
  return text ? [...text[1].matchAll(/<tspan x="([^"]+)" y="([^"]+)">([^<]*)<\/tspan>/g)] : [];
}

function pathData(svg) {
  return svg.match(/<path id="modules"[^>]* d="([^"]+)"/)[1];
}

function eyes(svg) {
  return svg.match(/<g id="landmarks">([\s\S]*?)<\/g>/)[1];
}

test('each frame reserves four full modules around its QR and exports the exact preview SVG', () => {
  for (const { id: frame } of frameChoices) {
    const { svg, src, height } = renderQR(sample, {
      ...classic,
      frame,
      title: 'Visitas',
      caption: 'Ver los horarios',
    });
    assert.equal(decodeURIComponent(src.slice(src.indexOf(',') + 1)), svg, frame);
    assert.ok(svg.includes('viewBox="0 0 ' + ART_WIDTH + ' ' + height + '"'));
    const quiet = svg.match(/<rect id="quiet-zone"[^>]+>/)[0];
    const transform = svg.match(
      /<g id="qr-code"[^>]*transform="translate\(([^ ]+) ([^)]+)\) scale\(([^)]+)\)"/,
    );
    const [x, y, scale] = transform.slice(1).map(Number);
    const startX = attr(quiet, 'x');
    const startY = attr(quiet, 'y');
    const width = attr(quiet, 'width');
    const fieldEnd = sample.size * scale;
    assert.equal(attr(quiet, 'height'), width);
    for (const margin of [
      x - startX,
      y - startY,
      startX + width - x - fieldEnd,
      startY + width - y - fieldEnd,
    ]) {
      assert.ok(Math.abs(margin / scale - 4) < 1e-8, frame);
    }
  }
});

test('the selected tile shape reaches reserved timing cells, with independent finder geometry', () => {
  const row = 6;
  const col = 8;
  assert.ok(sample.get(row, col) && sample.isReserved(row, col));
  const paths = new Set();
  for (const { id: shape } of moduleChoices) {
    const { svg } = renderQR(sample, { ...classic, shape });
    const path = pathData(svg);
    if (shape !== 'square') assert.ok(path.includes('M8 6m'), shape);
    paths.add(path);
  }
  assert.equal(paths.size, moduleChoices.length);
  const explicit = ['square', 'soft', 'round'].map((value) =>
    eyes(renderQR(sample, { ...classic, eyes: value }).svg),
  );
  assert.equal(new Set(explicit).size, 3);
  assert.equal(eyes(renderQR(sample, { ...classic, shape: 'dots', eyes: 'auto' }).svg), explicit[2]);
  assert.equal(eyes(renderQR(sample, { ...classic, shape: 'fluid', eyes: 'auto' }).svg), explicit[1]);
});

test('frame text reflows whole words and graphemes, respects deliberate blank lines, and grows the SVG', () => {
  const accent = 'e\u0301';
  const flag = '🇦🇷';
  const family = '👨‍👩‍👧‍👦';
  const word = (family + flag + accent).repeat(8);
  for (const { id: frame } of framesWithText) {
    const style = { ...classic, frame };
    const short = renderQR(sample, { ...style, title: 'Fiesta', caption: 'Ver' });
    const long = renderQR(sample, {
      ...style,
      title: '& <Inicio>\n\n' + word,
      caption: 'Una invitación para quienes disfrutan de la música en vivo\n' + 'W'.repeat(100),
    });
    assert.ok(long.height > short.height, frame);
    assert.doesNotMatch(long.svg, /textLength|lengthAdjust/);
    const heading = spans(long.svg, 'title');
    const blankLine = heading.findIndex((line) => line[3] === '');
    assert.ok(blankLine > 0);
    assert.equal(
      heading
        .slice(0, blankLine)
        .map((line) => line[3])
        .join(' '),
      '&amp; &lt;Inicio&gt;',
    );
    const wrapped = heading.slice(blankLine + 1);
    assert.ok(wrapped.length > 1);
    assert.equal(wrapped.map((line) => line[3]).join(''), word);
    for (const line of wrapped)
      assert.equal(line[3].replaceAll(family, '').replaceAll(flag, '').replaceAll(accent, ''), '');
    const label = spans(long.svg, 'caption');
    assert.ok(label.length > 2, frame);
    const split = label.findIndex((line) => /^W+$/.test(line[3]));
    assert.equal(
      label
        .slice(0, split)
        .map((line) => line[3])
        .join(' '),
      'Una invitación para quienes disfrutan de la música en vivo',
    );
    assert.equal(
      label
        .slice(split)
        .map((line) => line[3])
        .join(''),
      'W'.repeat(100),
    );
    const ys = [...heading, ...label].map((line) => Number(line[2]));
    assert.ok(ys.every((y, i) => y > (ys[i - 1] ?? 0) && y < long.height));
  }
});

test('fallback wrapping keeps emoji, flags and combining marks together on older browsers', async () => {
  const original = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');
  const word = '👩🏽‍💻🇦🇷e\u0301'.repeat(14);
  try {
    Object.defineProperty(Intl, 'Segmenter', { ...original, value: undefined });
    const { layoutFrame } = await import('../src/utils/qr-layout.ts?fallback-test');
    const { lettering } = layoutFrame({ ...classic, frame: 'ticket', caption: word });
    const lines = spans(lettering, 'caption').map((line) => line[3]);
    assert.ok(lines.length > 1);
    assert.equal(lines.join(''), word);
    for (const line of lines)
      assert.equal(line.replaceAll('👩🏽‍💻', '').replaceAll('🇦🇷', '').replaceAll('e\u0301', ''), '');
  } finally {
    Object.defineProperty(Intl, 'Segmenter', original);
  }
});

test('logo backing excludes every functional cell, including the center alignment mark of larger codes', () => {
  const logo =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';
  for (const length of [1, 40, 300, 1100]) {
    const matrix = createMatrix('v'.repeat(length), true);
    const { svg } = renderQR(matrix, { ...classic, logo, frame: 'poster' });
    const backing = svg.match(/<g id="logo">(<rect [^>]+>)/)?.[1];
    assert.ok(backing, 'logo on ' + matrix.size + ' modules');
    const x = attr(backing, 'x'),
      y = attr(backing, 'y'),
      n = attr(backing, 'width');
    assert.ok(n <= 17 && n >= 3 && n === attr(backing, 'height'));
    for (let row = y; row < y + n; row++) {
      for (let col = x; col < x + n; col++) assert.equal(Boolean(matrix.isReserved(row, col)), false);
    }
  }
});

test('changing color, text, eyes, shape or payload immediately updates the artwork', () => {
  const style = { ...classic, frame: 'ticket', title: 'Hospital de día', shape: 'leaf', eyes: 'round' };
  const original = renderQR(sample, style);
  const edits = renderQR(sample, { ...style, eyes: 'square', ink: '#702143', title: 'Visitas' });
  assert.equal(pathData(original.svg), pathData(edits.svg));
  assert.notEqual(eyes(original.svg), eyes(edits.svg));
  assert.match(edits.svg, /fill="#702143"/);
  assert.equal(spans(edits.svg, 'title')[0][3], 'Visitas');
  assert.notEqual(pathData(original.svg), pathData(renderQR(sample, { ...style, shape: 'dots' }).svg));
  assert.deepEqual(renderQR(sample, style), original);
  assert.notEqual(pathData(original.svg), pathData(renderQR(createMatrix('Otra dirección'), style).svg));
});
