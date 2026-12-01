import assert from 'node:assert/strict';
import test from 'node:test';
import { contentFor, emptyDrafts, examples, serializeWiFi, updateWiFi } from '../src/utils/qr-utils.ts';

test('switching to an open network erases the password, including on switching back', () => {
  const privateNetwork = { ssid: 'Visitas', encryption: 'WPA', password: 'vieja-clave', hidden: true };
  const open = updateWiFi(privateNetwork, { encryption: 'nopass' });
  assert.equal(open.password, '');
  assert.equal(updateWiFi(open, { encryption: 'WPA' }).password, '');
  assert.equal(serializeWiFi(open), 'WIFI:T:nopass;S:Visitas;H:true;;');
  assert.equal(
    serializeWiFi({ ...open, password: 'clave-residual' }),
    'WIFI:T:nopass;S:Visitas;H:true;;',
  );
  assert.equal(updateWiFi(open, { password: 'autocompletado' }).password, '');
});

test('escapes Wi-Fi delimiters and keeps significant spaces', () => {
  const wifi = { ssid: ' Mi;Red,5G ', encryption: 'WPA', password: 'a:b\\c"d', hidden: false };
  assert.equal(serializeWiFi(wifi), 'WIFI:T:WPA;S: Mi\\;Red\\,5G ;P:a\\:b\\\\c\\"d;;');
});

test('all six examples produce data, empty forms do not', () => {
  for (const type of Object.keys(examples)) {
    assert.equal(contentFor(type, examples).status, 'ready');
    assert.equal(contentFor(type, emptyDrafts).status, 'empty');
  }
  assert.equal(
    contentFor('whatsapp', examples).payload,
    'https://wa.me/12025550148?text=' + encodeURIComponent(examples.whatsapp.message),
  );
  assert.equal(
    contentFor('sms', examples).payload,
    'sms:+12025550148?body=' + encodeURIComponent(examples.sms.message),
  );
});

test('normalizes URLs and rejects invalid content before export', () => {
  const url = (value) => contentFor('url', { ...emptyDrafts, url: { url: value } });
  assert.equal(url('example.com/a?q=1').payload, 'https://example.com/a?q=1');
  assert.equal(url('enlace inválido').status, 'invalid');
  assert.equal(url('javascript:alert(1)').status, 'invalid');
  assert.equal(
    contentFor('wifi', { ...emptyDrafts, wifi: { ...emptyDrafts.wifi, ssid: 'Visitas' } }).field,
    'password',
  );
});
