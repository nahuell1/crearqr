import { FiPlus, FiBookOpen } from 'react-icons/fi';
import type { QRGeneratorType } from '@/types/qr-types';
import { commonQuestions, guides, SITE, types } from '@/utils/qr-guides';
import Brand from './Brand';
import SiteHeader from './SiteHeader';
import Hero from './Hero';
import QRGeneratorContainer from './QRGeneratorContainer';

export default function StudioPage({ type }: { type?: QRGeneratorType }) {
  const guide = type && guides[type];
  const questions = guide
    ? [{ question: guide.question, answer: guide.answer }, ...commonQuestions]
    : commonQuestions;
  const graph = guide
    ? [
        {
          '@type': 'WebPage',
          '@id': SITE + '/qr/' + guide.slug,
          name: guide.title,
          description: guide.description,
          inLanguage: 'es-AR',
          isPartOf: { '@id': SITE + '/#website' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'CrearQR', item: SITE + '/' },
            { '@type': 'ListItem', position: 2, name: guide.title, item: SITE + '/qr/' + guide.slug },
          ],
        },
      ]
    : [
        {
          '@type': 'WebSite',
          '@id': SITE + '/#website',
          url: SITE + '/',
          name: 'CrearQR',
          inLanguage: 'es-AR',
        },
        {
          '@type': 'WebApplication',
          '@id': SITE + '/#app',
          name: 'CrearQR',
          url: SITE + '/',
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Web',
          browserRequirements: 'Requires JavaScript',
          inLanguage: 'es-AR',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'ARS' },
          featureList: [
            'Generación local de códigos QR',
            'Diseños con marcos, colores, texto y logo',
            'Descargas en PNG y SVG',
          ],
        },
      ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
            /</g,
            '\\u003c',
          ),
        }}
      />
      <a className="skip-link" href="#generador">
        Saltar al generador
      </a>
      <SiteHeader />
      <main className="shell">
        <Hero type={type} />
        <QRGeneratorContainer initialType={type} />
        <section className="guide-section" id="guia" aria-labelledby="guide-title">
          <div className="guide-heading">
            <span className="guide-icon">
              <FiBookOpen />
            </span>
            <h2 id="guide-title">
              Guía rápida<span>.</span>
            </h2>
            <p>{guide ? guide.hint : 'Respuestas para crear, imprimir y compartir tu QR.'}</p>
          </div>
          <div className="faqs">
            {questions.map((q) => (
              <details key={q.question}>
                <summary>
                  {q.question}
                  <FiPlus aria-hidden="true" />
                </summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell">
          <div className="footer-top">
            <Brand />
            <nav aria-label="Generadores por tipo de QR">
              {types.map((t) => (
                <a key={t} href={'/qr/' + guides[t].slug} aria-current={t === type ? 'page' : undefined}>
                  QR de {guides[t].name}
                </a>
              ))}
            </nav>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} CrearQR · Hecho por <a href="https://ndev.com.ar">ndev</a>
            </span>
            <a href="https://ndev.com.ar/about">Contacto</a>
          </div>
        </div>
      </footer>
    </>
  );
}
