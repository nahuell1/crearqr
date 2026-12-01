import { FiAlignLeft, FiLink, FiMail, FiMessageSquare, FiWifi, FiCheck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { types, guides } from '@/utils/qr-guides';
import type { QRGeneratorType } from '@/types/qr-types';

const icons = {
  url: FiLink,
  whatsapp: FaWhatsapp,
  wifi: FiWifi,
  text: FiAlignLeft,
  email: FiMail,
  sms: FiMessageSquare,
};

export default function QRTypeSelector({
  current,
  onChange,
}: {
  current: QRGeneratorType;
  onChange: (type: QRGeneratorType) => void;
}) {
  return (
    <fieldset className="type-field">
      <legend>¿Qué querés compartir?</legend>
      <div className="type-options">
        {types.map((type) => {
          const Icon = icons[type];
          return (
            <button
              type="button"
              key={type}
              className={'type-option type-' + type}
              aria-pressed={current === type}
              onClick={() => onChange(type)}
            >
              <span className="type-icon">
                <Icon aria-hidden="true" />
              </span>
              <span>{guides[type].name}</span>
              {current === type && <FiCheck className="type-check" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
