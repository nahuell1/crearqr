import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { printContrast } from '../src/utils/qr-design.ts';
import { printAdvice, suggestPrintColors } from '../src/utils/qr-contrast.ts';

test('colour advice distinguishes similar colours from an inverted palette', () => {
  assert.equal(printAdvice(printContrast('#ffffff', '#ffffff')), 'low');
  assert.equal(printAdvice(printContrast('#ffffff', '#000000')), 'inverted');
  assert.equal(printAdvice(printContrast('#000000', '#ffffff')), 'ok');
});

test('the optional correction keeps good colours and swaps a high-contrast inverted pair', () => {
  assert.deepEqual(suggestPrintColors('#111111', '#fafafa'), { ink: '#111111', paper: '#fafafa' });
  assert.deepEqual(suggestPrintColors('#fafafa', '#111111'), { ink: '#111111', paper: '#fafafa' });
  for (const [ink, paper] of [
    ['#ffffff', '#ffffff'],
    ['#151515', '#151515'],
    ['#ee9999', '#ffaaaa'],
    ['#888888', '#838383'],
  ]) {
    const suggestion = suggestPrintColors(ink, paper);
    assert.equal(printAdvice(printContrast(suggestion.ink, suggestion.paper)), 'ok');
  }
});
