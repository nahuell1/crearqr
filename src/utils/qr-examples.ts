import type { Drafts, QRGeneratorType } from '../types/qr-types';
import type { QRTemplate } from './qr-design';
import { contentFor, emptyDrafts } from './qr-utils.ts';

export function templateExample(template: QRTemplate): {
  type: QRGeneratorType;
  drafts: Drafts;
  payload: string;
} {
  const { type, value } = template.sample;
  const drafts = { ...emptyDrafts, [type]: { ...value } };
  const content = contentFor(type, drafts);
  if (content.status !== 'ready') throw new Error('Datos de muestra inválidos en ' + template.id);
  return { type, drafts, payload: content.payload };
}
