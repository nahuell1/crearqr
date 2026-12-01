import { useState, type InputHTMLAttributes } from 'react';
import { FiChevronDown, FiEye, FiEyeOff, FiLink } from 'react-icons/fi';
import type { Drafts, Encryption, QRGeneratorType, UpdateDraft } from '@/types/qr-types';
import type { ContentResult } from '@/utils/qr-utils';

type Props = {
  type: QRGeneratorType;
  drafts: Drafts;
  update: UpdateDraft;
  result: ContentResult;
  onExample: () => void;
};

type FieldProps = {
  id: string;
  label: string;
  value: string;
  change: (value: string) => void;
  placeholder?: string;
  inputType?: string;
  area?: boolean;
  maxLength?: number;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  suffix?: React.ReactNode;
  result: ContentResult;
  inputMode?: InputHTMLAttributes<HTMLInputElement>['inputMode'];
};

function Field({
  id,
  label,
  value,
  change,
  placeholder,
  inputType = 'text',
  area,
  maxLength,
  icon,
  action,
  suffix,
  result,
  inputMode,
}: FieldProps) {
  const error = result.status === 'invalid' && result.field === id ? result.message : '';
  const props = {
    id,
    value,
    placeholder,
    maxLength,
    autoComplete: 'off',
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? id + '-error' : undefined,
  };
  return (
    <div className="field">
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div className={'input-wrap' + (icon ? ' with-icon' : '') + (suffix ? ' with-suffix' : '')}>
        {icon}
        {area ? (
          <textarea {...props} rows={3} onChange={(e) => change(e.target.value)} />
        ) : (
          <input
            {...props}
            type={inputType}
            inputMode={inputMode}
            spellCheck={
              inputType === 'email' || id === 'url' || inputType === 'password' ? false : undefined
            }
            onChange={(e) => change(e.target.value)}
          />
        )}
        {suffix}
      </div>
      {error && (
        <p className="field-error" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContentFields({ type, drafts, update, result, onExample }: Props) {
  const [showKey, setShowKey] = useState(false);
  const example = (
    <button type="button" className="text-button" onClick={onExample}>
      Usar ejemplo
    </button>
  );
  const shared = { result };
  switch (type) {
    case 'url':
      return (
        <Field
          {...shared}
          id="url"
          label="Dirección web"
          value={drafts.url.url}
          change={(url) => update('url', { url })}
          placeholder="https://tusitio.com.ar"
          inputMode="url"
          maxLength={2500}
          icon={<FiLink />}
          action={example}
        />
      );
    case 'text':
      return (
        <Field
          {...shared}
          id="text"
          label="Texto del QR"
          area
          value={drafts.text.text}
          change={(text) => update('text', { text })}
          maxLength={2200}
          placeholder="Escribí lo que querés compartir"
          action={example}
        />
      );
    case 'whatsapp':
    case 'sms':
      return (
        <>
          <Field
            {...shared}
            id="phoneNumber"
            label={type === 'whatsapp' ? 'Número de WhatsApp' : 'Número de teléfono'}
            inputType="tel"
            maxLength={32}
            value={drafts[type].phoneNumber}
            change={(phoneNumber) => update(type, { phoneNumber })}
            placeholder="+54 9 11 1234 5678"
            action={example}
          />
          <Field
            {...shared}
            id="message"
            label="Mensaje (opcional)"
            area
            maxLength={1200}
            value={drafts[type].message}
            change={(message) => update(type, { message })}
            placeholder="Hola, quería consultar por…"
          />
        </>
      );
    case 'email':
      return (
        <>
          <Field
            {...shared}
            id="email"
            label="Correo electrónico"
            inputType="email"
            maxLength={254}
            value={drafts.email.email}
            change={(email) => update('email', { email })}
            placeholder="hola@tusitio.com.ar"
            action={example}
          />
          <Field
            {...shared}
            id="subject"
            label="Asunto (opcional)"
            maxLength={200}
            value={drafts.email.subject}
            change={(subject) => update('email', { subject })}
          />
          <Field
            {...shared}
            id="body"
            label="Mensaje (opcional)"
            area
            maxLength={1200}
            value={drafts.email.body}
            change={(body) => update('email', { body })}
          />
        </>
      );
    case 'wifi': {
      const network = drafts.wifi;
      return (
        <>
          <Field
            {...shared}
            id="ssid"
            label="Nombre de la red (SSID)"
            maxLength={32}
            value={network.ssid}
            change={(ssid) => update('wifi', { ssid })}
            placeholder="Nombre exacto de la red"
            action={example}
          />
          <div className="field">
            <label htmlFor="encryption">Seguridad de la red</label>
            <div className="select-wrap">
              <select
                id="encryption"
                value={network.encryption}
                onChange={(e) => {
                  setShowKey(false);
                  update('wifi', { encryption: e.target.value as Encryption });
                }}
              >
                <option value="WPA">WPA / WPA2 Personal</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Sin contraseña</option>
              </select>
              <FiChevronDown />
            </div>
          </div>
          {network.encryption !== 'nopass' && (
            <Field
              {...shared}
              id="password"
              label="Contraseña"
              inputType={showKey ? 'text' : 'password'}
              maxLength={128}
              value={network.password}
              change={(password) => update('wifi', { password })}
              suffix={
                <button
                  className="inside-button"
                  type="button"
                  aria-label={showKey ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setShowKey(!showKey)}
                >
                  {showKey ? <FiEyeOff /> : <FiEye />}
                </button>
              }
            />
          )}
          <label className="check-label">
            <input
              type="checkbox"
              checked={network.hidden}
              onChange={(e) => update('wifi', { hidden: e.target.checked })}
            />
            Red oculta
          </label>
        </>
      );
    }
  }
}
