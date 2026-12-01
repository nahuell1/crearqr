export type QRGeneratorType = 'url' | 'whatsapp' | 'wifi' | 'text' | 'email' | 'sms';
export type Encryption = 'WPA' | 'WEP' | 'nopass';

export interface WiFiFormData {
  ssid: string;
  encryption: Encryption;
  password: string;
  hidden: boolean;
}

export interface Drafts {
  url: { url: string };
  whatsapp: { phoneNumber: string; message: string };
  wifi: WiFiFormData;
  text: { text: string };
  email: { email: string; subject: string; body: string };
  sms: { phoneNumber: string; message: string };
}

export type UpdateDraft = <K extends QRGeneratorType>(type: K, patch: Partial<Drafts[K]>) => void;
export type ModuleShape = 'square' | 'rounded' | 'dots' | 'fluid' | 'diamond' | 'leaf';
export type EyeShape = 'auto' | 'square' | 'soft' | 'round';
export type Frame =
  'none' | 'outline' | 'double' | 'band' | 'ticket' | 'poster' | 'arch' | 'stamp' | 'label' | 'plaque';

export interface QRStyle {
  ink: string;
  paper: string;
  accent: string;
  shape: ModuleShape;
  eyes: EyeShape;
  frame: Frame;
  title: string;
  caption: string;
  logo: string;
}
