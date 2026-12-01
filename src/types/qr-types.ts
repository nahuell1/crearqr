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
export type ModuleShape = 'square' | 'rounded' | 'dots';
export type Frame = 'none' | 'outline' | 'band' | 'ticket';

export interface QRStyle {
  ink: string;
  paper: string;
  accent: string;
  shape: ModuleShape;
  frame: Frame;
  caption: string;
  logo: string;
}
