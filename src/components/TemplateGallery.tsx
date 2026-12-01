import Image from 'next/image';
import { FiCheck, FiPlus } from 'react-icons/fi';
import { templates } from '@/utils/qr-design';
import type { QRStyle } from '@/types/qr-types';

export default function TemplateGallery({
  active,
  onApply,
}: {
  active?: string;
  onApply: (style: QRStyle, name: string) => void;
}) {
  return (
    <section className="templates-section" id="plantillas" aria-labelledby="templates-title">
      <div className="section-heading">
        <h2 id="templates-title">
          Plantillas de diseño<span>.</span>
        </h2>
        <p>Aplicá una a tu QR y ajustá los detalles.</p>
      </div>
      <div className="template-grid">
        {templates.map((t, i) => (
          <button
            type="button"
            key={t.id}
            className={'template-card ' + t.theme}
            onClick={() => onApply(t.style, t.name)}
            aria-label={'Aplicar plantilla ' + t.name}
          >
            <span className="template-art" aria-hidden="true">
              <span className="template-pattern" />
              <span className="template-word">
                {['Carta', 'Estudio', 'Club'][i]}
                <em>{['de café.', 'Lila.', 'Botánico.'][i]}</em>
              </span>
              <Image
                unoptimized
                width={88}
                height={104}
                src={'/muestras/' + t.id + '-plantilla.svg'}
                alt=""
              />
            </span>
            <span className="template-caption">
              <span>
                <strong>{t.name}</strong>
                <small>{t.use}</small>
              </span>
              <span className="template-action">{active === t.id ? <FiCheck /> : <FiPlus />}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
