'use client';

import Link from 'next/link';
import { FiEdit3 } from 'react-icons/fi';
import type { QRGeneratorType } from '@/types/qr-types';
import { templates } from '@/utils/qr-design';
import { guides } from '@/utils/qr-guides';
import { TemplateChoice } from './TemplateGallery';
import './showcase.css';

export default function Hero({
  type,
  onApplyTemplate,
}: {
  type?: QRGeneratorType;
  onApplyTemplate: (id: string) => void;
}) {
  const guide = type && guides[type];
  const matching = type ? templates.filter((template) => template.sample.type === type) : [];
  const featured = [...new Set([...matching, ...templates])].slice(0, 3);

  return (
    <section className="qs-intro" aria-labelledby="hero-title">
      <div className="qs-intro-copy">
        {guide && (
          <nav className="qs-breadcrumb" aria-label="Ruta de navegación">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{guide.name}</span>
          </nav>
        )}
        <h1 id="hero-title">{guide?.heading ?? 'Crear un código QR'}</h1>
        <p>
          {guide
            ? guide.description
            : 'Personalizá un QR para tu web, Wi-Fi o WhatsApp. Descargalo en PNG o SVG.'}
        </p>
        <a className="qs-enter" href="#generador">
          <FiEdit3 aria-hidden="true" />
          Abrir editor
        </a>
      </div>

      <div className="qs-featured" aria-labelledby="featured-title">
        <div className="qs-featured-heading">
          <h2 id="featured-title">Empezá con una plantilla</h2>
          <a href="#plantillas">Ver catálogo</a>
        </div>
        <div className="qs-featured-list">
          {featured.map((template) => (
            <TemplateChoice
              compact
              key={template.id}
              template={template}
              onApplyTemplate={onApplyTemplate}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
