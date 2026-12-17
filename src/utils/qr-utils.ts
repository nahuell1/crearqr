import type { Drafts, QRGeneratorType, WiFiFormData } from '../types/qr-types';

export const emptyDrafts: Drafts = {
  url: { url: '' },
  whatsapp: { phoneNumber: '', message: '' },
  wifi: { ssid: '', encryption: 'WPA', password: '', hidden: false },
  text: { text: '' },
  email: { email: '', subject: '', body: '' },
  sms: { phoneNumber: '', message: '' },
};

export const examples: Drafts = {
  url: { url: 'https://crearqr.com.ar' },
  whatsapp: { phoneNumber: '+1 202 555 0148', message: '¡Hola! Quiero hacer una consulta.' },
  wifi: { ssid: 'Café de ejemplo', encryption: 'nopass', password: '', hidden: false },
  text: { text: '¡Gracias por pasar! Nos vemos en la próxima edición.' },
  email: { email: 'hola@example.com', subject: 'Consulta', body: '' },
  sms: { phoneNumber: '+1 202 555 0148', message: '¡Hola!' },
};

export function updateWiFi(current: WiFiFormData, patch: Partial<WiFiFormData>): WiFiFormData {
  const next = { ...current, ...patch };
  if (next.encryption === 'nopass') next.password = '';
  return next;
}

function escapeWiFi(value: string): string {
  return value.replace(/[\\;,:"]/g, '\\$&');
}

export function serializeWiFi(network: WiFiFormData): string {
  const fields = ['WIFI:T:' + network.encryption, 'S:' + escapeWiFi(network.ssid)];
  if (network.encryption !== 'nopass' && network.password)
    fields.push('P:' + escapeWiFi(network.password));
  if (network.hidden) fields.push('H:true');
  return fields.join(';') + ';;';
}

export type ContentResult =
  | { status: 'empty' }
  | { status: 'invalid'; field: string; message: string }
  | { status: 'ready'; payload: string };

const ready = (payload: string): ContentResult => ({ status: 'ready', payload });
const invalid = (field: string, message: string): ContentResult => ({
  status: 'invalid',
  field,
  message,
});
const empty: ContentResult = { status: 'empty' };

export function contentFor(type: QRGeneratorType, drafts: Drafts): ContentResult {
  switch (type) {
    case 'url': {
      const value = drafts.url.url.trim();
      if (!value) return empty;
      try {
        const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/:?#]+:\d+(?:[/?#]|$)/.test(value);
        const url = new URL(hasScheme ? value : 'https://' + value);
        if (
          !['https:', 'http:'].includes(url.protocol) ||
          /\s/.test(value) ||
          !url.hostname ||
          (!hasScheme &&
            !url.hostname.includes('.') &&
            url.hostname !== 'localhost' &&
            !url.hostname.startsWith('['))
        ) {
          throw new Error('url');
        }
        return ready(url.href);
      } catch {
        return invalid('url', 'Ingresá un enlace web válido, por ejemplo https://tusitio.com.ar.');
      }
    }
    case 'text':
      return drafts.text.text.trim() ? ready(drafts.text.text) : empty;
    case 'wifi': {
      const network = drafts.wifi;
      if (!network.ssid) return empty;
      if (new TextEncoder().encode(network.ssid).length > 32)
        return invalid(
          'ssid',
          'El nombre de la red admite hasta 32 bytes. Verificá el nombre en tu router.',
        );
      if (network.encryption !== 'nopass' && !network.password)
        return invalid('password', 'Ingresá la clave de la red o elegí «Sin contraseña».');
      return ready(serializeWiFi(network));
    }
    case 'email': {
      const { email, subject, body } = drafts.email;
      const address = email.trim();
      if (!address) return empty;
      if (!/^[^\s@?&#,;]+@[^\s@?&#,;]+\.[^\s@?&#,;]+$/.test(address))
        return invalid('email', 'Ingresá una dirección de correo válida.');
      const query = [];
      if (subject) query.push('subject=' + encodeURIComponent(subject));
      if (body) query.push('body=' + encodeURIComponent(body));
      return ready(
        'mailto:' + address.replace(/%/g, '%25') + (query.length ? '?' + query.join('&') : ''),
      );
    }
    case 'sms':
    case 'whatsapp': {
      const { phoneNumber, message } = drafts[type];
      if (!phoneNumber.trim()) return empty;
      const digits = phoneNumber.replace(/[\s()+.-]/g, '');
      const international = type === 'whatsapp';
      if (
        !/^\+?[\d\s().-]+$/.test(phoneNumber.trim()) ||
        !/^\d{3,15}$/.test(digits) ||
        (international && !/^[1-9]\d{6,14}$/.test(digits))
      ) {
        return invalid(
          'phoneNumber',
          international
            ? 'Ingresá un número con código de país, por ejemplo +54 9 11 1234 5678.'
            : 'Ingresá un número de teléfono válido.',
        );
      }
      const target = international
        ? 'https://wa.me/' + digits
        : 'sms:' + (phoneNumber.trim().startsWith('+') ? '+' : '') + digits;
      const param = international ? '?text=' : '?body=';
      return ready(target + (message ? param + encodeURIComponent(message) : ''));
    }
  }
}
