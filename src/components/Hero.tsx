'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiChevronLeft, FiChevronRight, FiGrid } from 'react-icons/fi';
import type { QRGeneratorType } from '@/types/qr-types';
import { guides } from '@/utils/qr-guides';
import { templates } from '@/utils/qr-design';

const specimens = [
  {
    name: 'Café de barrio',
    first: 'Café de',
    last: 'barrio.',
    tag: 'CAFÉ DE ESPECIALIDAD',
    label: 'Ver la carta',
  },
  {
    name: 'Estudio Lila',
    first: 'Estudio',
    last: 'Lila.',
    tag: 'DISEÑO INDEPENDIENTE',
    label: 'Mi portfolio',
  },
  {
    name: 'Club Botánico',
    first: 'Club',
    last: 'Botánico.',
    tag: 'CLUB DE PLANTAS',
    label: 'Wi-Fi de visitas',
  },
] as const;

function PrintMark({ index }: { index: number }) {
  if (index === 1)
    return (
      <svg
        className="print-mark"
        viewBox="0 0 80 80"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
      >
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <ellipse key={deg} cx="40" cy="40" rx="9" ry="35" transform={'rotate(' + deg + ' 40 40)'} />
        ))}
      </svg>
    );
  if (index === 2)
    return (
      <svg
        className="print-mark"
        viewBox="0 0 80 80"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      >
        {[0, 12, 24, 36, 48, 60, 72].map((deg) => (
          <path
            key={deg}
            transform={'rotate(' + (deg - 36) + ' 40 64)'}
            d="M40 65Q10 37 38 8Q57 31 40 65Z"
          />
        ))}
      </svg>
    );
  return (
    <svg
      className="print-mark"
      viewBox="0 0 80 80"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {Array.from({ length: 12 }, (_, n) => (
        <ellipse key={n} cx="40" cy="23" rx="6.7" ry="16" transform={'rotate(' + n * 30 + ' 40 40)'} />
      ))}
      <circle cx="40" cy="40" r="8" fill="currentColor" />
    </svg>
  );
}

function Ticket({ index, back = false }: { index: number; back?: boolean }) {
  const s = specimens[index];
  return (
    <div
      className={'sample-ticket ' + templates[index].theme + (back ? ' back-ticket' : ' front-ticket')}
      aria-hidden="true"
    >
      <div className="ticket-main">
        <div className="ticket-top">
          <svg
            className="ticket-star"
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M8 1v14M1 8h14M3 3l10 10M13 3 3 13" />
          </svg>
          <span>{s.tag}</span>
        </div>
        <div className="ticket-title">
          {s.first}
          <br />
          {s.last}
        </div>
        <PrintMark index={index} />
        <div className="ticket-bottom">
          <span>{s.label}</span>
          <span className="ticket-bars" />
        </div>
      </div>
      <div className="ticket-stub">
        <Image
          unoptimized
          loading="eager"
          src={'/muestras/' + templates[index].id + '-muestra.svg'}
          alt=""
          width={100}
          height={100}
          draggable="false"
        />
        <span>ESCANEAME</span>
      </div>
    </div>
  );
}

export default function Hero({ type }: { type?: QRGeneratorType }) {
  const [index, setIndex] = useState(type === 'wifi' ? 2 : 0);
  const guide = type && guides[type];
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        {guide ? (
          <nav className="hero-crumbs" aria-label="Ruta de navegación">
            <Link href="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <span>QR de {guide.name}</span>
          </nav>
        ) : (
          <p className="hero-kicker">
            <span className="kicker-line" />
            GENERADOR GRATUITO
          </p>
        )}
        <h1 id="hero-title">
          {guide ? guide.heading : 'Tu código QR,'}
          <br />
          <em>{guide ? guide.emphasis : 'a tu manera.'}</em>
        </h1>
        <p className="hero-desc">
          {guide
            ? guide.description
            : 'De un enlace a una carta de café. Diseñá un QR con tus colores y descargalo al instante, sin registrarte.'}
        </p>
        <a href="#generador" className="hero-cta">
          <FiGrid />
          Crear mi QR
        </a>
      </div>
      <div
        className="hero-gallery"
        aria-label="Ejemplos de códigos QR personalizados"
        aria-roledescription="carrusel"
      >
        <div className="print-lines" aria-hidden="true" />
        <span className="registration reg-one" aria-hidden="true" />
        <span className="registration reg-two" aria-hidden="true" />
        <div key={index} className="deck">
          <Ticket index={(index + 1) % specimens.length} back />
          <Ticket index={index} />
        </div>
        <div className="gallery-controls">
          <span className="gallery-label" aria-live="polite">
            {specimens[index].name}
          </span>
          <button type="button" aria-label="Ejemplo anterior" onClick={() => setIndex((index + 2) % 3)}>
            <FiChevronLeft />
          </button>
          <button type="button" aria-label="Ejemplo siguiente" onClick={() => setIndex((index + 1) % 3)}>
            <FiChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
