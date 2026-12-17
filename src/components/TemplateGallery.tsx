'use client';

import Image from 'next/image';
import { useState, type CSSProperties } from 'react';
import { FiCheck, FiChevronDown, FiChevronUp, FiEdit2 } from 'react-icons/fi';
import {
  frameChoices,
  moduleChoices,
  templateCategories,
  templates,
  type QRTemplate,
} from '@/utils/qr-design';
import { guides } from '@/utils/qr-guides';

const initialCount = 4;

interface ChoiceProps {
  template: QRTemplate;
  onApplyTemplate: (id: string) => void;
  compact?: boolean;
  active?: boolean;
}

export function TemplateChoice({
  template,
  onApplyTemplate,
  compact = false,
  active = false,
}: ChoiceProps) {
  const frame = frameChoices.find((item) => item.id === template.style.frame);
  const modules = moduleChoices.find((item) => item.id === template.style.shape);
  const descriptionId = (compact ? 'muestra-' : 'plantilla-') + template.id + '-detalle';
  const subtitle = compact ? guides[template.sample.type].name : template.use;
  return (
    <button
      type="button"
      className={'qs-choice' + (compact ? ' qs-choice-compact' : '')}
      data-template-id={template.id}
      data-current={active || undefined}
      aria-label={template.name + ' ' + subtitle + (compact ? ' · Abrir ejemplo' : ' · Aplicar plantilla')}
      aria-describedby={descriptionId}
      aria-current={active ? 'true' : undefined}
      onClick={() => onApplyTemplate(template.id)}
      style={{ '--qs-template-accent': template.style.accent } as CSSProperties}
    >
      <span className="qs-mat">
        <Image
          unoptimized
          loading={compact ? 'eager' : 'lazy'}
          src={'/muestras/' + template.id + '-plantilla.svg?v=2'}
          width={320}
          height={420}
          alt=""
          draggable="false"
        />
      </span>
      <span className="qs-choice-info">
        <span className="qs-choice-detail">
          <strong>{template.name}</strong>{' '}
          <small>{subtitle}</small>{' '}
        </span>
        <span className="qs-edit-mark" aria-hidden="true">
          {active ? <FiCheck /> : <FiEdit2 />}
        </span>
      </span>
      <span hidden id={descriptionId}>
        {[compact && template.use, frame?.label, modules?.label].filter(Boolean).join(' · ')}
      </span>
    </button>
  );
}

interface GalleryProps {
  active?: string;
  onApplyTemplate: (id: string) => void;
}

export default function TemplateGallery({ active, onApplyTemplate }: GalleryProps) {
  const [category, setCategory] = useState('');
  const [expanded, setExpanded] = useState(false);
  const filtered = category ? templates.filter((template) => template.category === category) : templates;
  const visible = expanded ? filtered : filtered.slice(0, initialCount);

  return (
    <section className="qs-catalog" id="plantillas" aria-labelledby="templates-title">
      <div className="qs-catalog-heading">
        <h2 id="templates-title">Plantillas</h2>
        <label className="qs-filter" htmlFor="plantillas-uso">
          <span>Filtrar por uso</span>
          <span className="qs-select">
            <select
              id="plantillas-uso"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setExpanded(false);
              }}
            >
              <option value="">Todos los usos</option>
              {templateCategories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <FiChevronDown aria-hidden="true" />
          </span>
        </label>
      </div>

      <ul className="qs-catalog-list" id="catalogo-resultados">
        {visible.map((template) => (
          <li key={template.id}>
            <TemplateChoice
              template={template}
              active={active === template.id}
              onApplyTemplate={onApplyTemplate}
            />
          </li>
        ))}
      </ul>

      <div className="qs-catalog-foot">
        <span aria-live="polite" aria-atomic="true">
          {visible.length < filtered.length ? visible.length + ' de ' : ''}
          {filtered.length} {filtered.length === 1 ? 'plantilla' : 'plantillas'}
        </span>
        {filtered.length > initialCount && (
          <button
            type="button"
            data-expand-templates
            aria-expanded={expanded}
            aria-controls="catalogo-resultados"
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? 'Ver menos' : 'Ver las ' + filtered.length + ' plantillas'}
            {expanded ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  );
}
