'use client';

import Image from 'next/image';
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { FiEdit3, FiEye, FiInfo, FiSliders, FiX } from 'react-icons/fi';
import type { Drafts, QRGeneratorType, QRStyle, UpdateDraft } from '@/types/qr-types';
import { contentFor, emptyDrafts, examples, updateWiFi } from '@/utils/qr-utils';
import { classic, printContrast, templates, type QRTemplate } from '@/utils/qr-design';
import { suggestPrintColors } from '@/utils/qr-contrast';
import { templateExample } from '@/utils/qr-examples';
import { createMatrix, renderQR } from '@/utils/qr-graphics';
import { guides, SITE } from '@/utils/qr-guides';
import ContentFields from './ContentFields';
import QRTypeSelector from './QRTypeSelector';
import StyleFields from './StyleFields';
import QRDisplay from './QRDisplay';
import TemplateGallery from './TemplateGallery';
import Hero from './Hero';

export default function QRGeneratorContainer({ initialType }: { initialType?: QRGeneratorType }) {
  const [type, setType] = useState<QRGeneratorType>(initialType ?? 'url');
  const [drafts, setDrafts] = useState(emptyDrafts);
  const [style, setStyle] = useState<QRStyle>(classic);
  const [tab, setTab] = useState<'content' | 'style'>('content');
  const [announcement, setAnnouncement] = useState('');
  const [pending, setPending] = useState<QRTemplate | null>(null);
  const [demoSource, setDemoSource] = useState<Partial<Record<QRGeneratorType, string>>>({});
  const [styleSession, setStyleSession] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const choice = useRef<HTMLDialogElement>(null);
  const section = useRef<HTMLElement>(null);
  const contentTab = useRef<HTMLButtonElement>(null);
  const styleTab = useRef<HTMLButtonElement>(null);
  const result = contentFor(type, drafts);
  const demo = result.status === 'empty';
  const payload = demo ? SITE : result.status === 'ready' ? result.payload : '';
  const withLogo = Boolean(style.logo);
  const matrix = useMemo(() => {
    if (!payload) return null;
    try {
      return createMatrix(payload, withLogo);
    } catch {
      return null;
    }
  }, [payload, withLogo]);
  const art = useMemo(() => (matrix ? renderQR(matrix, style) : null), [matrix, style]);
  const error =
    result.status === 'invalid'
      ? result.message
      : !matrix
        ? 'El contenido supera la capacidad de este QR. Acortalo o quitá el logo.'
        : '';
  const update: UpdateDraft = (key, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [key]:
        key === 'wifi'
          ? updateWiFi(prev.wifi, patch as Partial<Drafts['wifi']>)
          : { ...prev[key], ...patch },
    }));
    setDemoSource((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };
  const changeStyle = (patch: Partial<QRStyle>) => setStyle((old) => ({ ...old, ...patch }));
  function hasPersonalContent(key: QRGeneratorType) {
    if (demoSource[key]) return false;
    const fields = drafts[key] as Record<string, unknown>;
    return Object.entries(emptyDrafts[key]).some(([name, initial]) => fields[name] !== initial);
  }
  function applyTemplate(t: QRTemplate, useExample: boolean) {
    choice.current?.close();
    setPending(null);
    setStyleSession((n) => n + 1);
    if (useExample) {
      const sample = templateExample(t);
      setDrafts((prev) => ({ ...prev, [sample.type]: sample.drafts[sample.type] }));
      setType(sample.type);
      setStyle({ ...t.style });
      setDemoSource((prev) => ({ ...prev, [sample.type]: t.name }));
    } else {
      setStyle((old) => ({ ...t.style, logo: old.logo }));
    }
    setTab('style');
    setAnnouncement('Plantilla aplicada. ' + t.name + '.');
    requestAnimationFrame(() => {
      styleTab.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView({ block: 'start' });
    });
  }
  function pickTemplate(id: string) {
    const t = templates.find((item) => item.id === id);
    if (!t) return;
    if (!style.logo && !hasPersonalContent(type) && !hasPersonalContent(t.sample.type)) {
      applyTemplate(t, true);
      return;
    }
    setPending(t);
    choice.current?.showModal();
  }
  function switchTabOnKey(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 'content' : e.key === 'End' ? 'style' : tab === 'content' ? 'style' : 'content';
    setTab(next);
    (next === 'content' ? contentTab : styleTab).current?.focus();
  }
  const activeTemplate = templates.find((t) =>
    Object.entries(t.style).every(([key, value]) => style[key as keyof QRStyle] === value),
  );
  return (
    <>
      <Hero type={initialType} onApplyTemplate={pickTemplate} />
      <span id="generator" aria-hidden="true" />
      <section ref={section} className="editor-section" id="generador" aria-labelledby="editor-title">
        <div className="editor-heading">
          <h2 id="editor-title">Editor de QR</h2>
          <a href="#plantillas">Elegir una plantilla</a>
        </div>
        <div className="workspace-grid">
          <div className="editor-panel panel">
            <div className="tab-bar">
              <div
                className="editor-tabs"
                role="tablist"
                aria-label="Editar QR"
                onKeyDown={switchTabOnKey}
              >
                <button
                  type="button"
                  ref={contentTab}
                  id="tab-content"
                  aria-controls="panel-content"
                  role="tab"
                  aria-selected={tab === 'content'}
                  tabIndex={tab === 'content' ? 0 : -1}
                  onClick={() => setTab('content')}
                >
                  <FiEdit3 />
                  Contenido
                </button>
                <button
                  type="button"
                  ref={styleTab}
                  id="tab-style"
                  aria-controls="panel-style"
                  role="tab"
                  aria-selected={tab === 'style'}
                  tabIndex={tab === 'style' ? 0 : -1}
                  onClick={() => setTab('style')}
                >
                  <FiSliders />
                  Diseño
                </button>
              </div>
              {art && (
                <button
                  type="button"
                  className="mobile-preview-link"
                  onClick={() => modal.current?.showModal()}
                >
                  {result.status === 'ready' ? (
                    <Image unoptimized src={art.src} width={24} height={24} alt="" />
                  ) : (
                    <FiEye />
                  )}
                  Ver QR
                </button>
              )}
            </div>
            <div
              id="panel-content"
              role="tabpanel"
              aria-labelledby="tab-content"
              hidden={tab !== 'content'}
              className="editor-content"
            >
              <QRTypeSelector current={type} onChange={setType} />
              <div key={type} className="content-fields">
                <ContentFields
                  type={type}
                  drafts={drafts}
                  update={update}
                  result={result}
                  onExample={() => {
                    update(type, examples[type]);
                    setDemoSource((prev) => ({ ...prev, [type]: 'Ejemplo' }));
                    setAnnouncement('Ejemplo cargado.');
                  }}
                />
              </div>
              {demoSource[type] && (
                <p className="sample-note">Estás usando datos de ejemplo. Podés reemplazarlos acá.</p>
              )}
              <details className="field-help">
                <summary>
                  <FiInfo aria-hidden="true" />
                  Consejo para {guides[type].name === 'Wi-Fi' ? 'esta red' : 'este QR'}
                </summary>
                <p>{guides[type].hint}</p>
              </details>
              <button
                type="button"
                className="personalize"
                onClick={() => {
                  setTab('style');
                  styleTab.current?.focus();
                }}
              >
                <FiSliders />
                Personalizar diseño
              </button>
            </div>
            <div
              id="panel-style"
              role="tabpanel"
              aria-labelledby="tab-style"
              hidden={tab !== 'style'}
              className="editor-content"
            >
              <StyleFields
                key={styleSession}
                style={style}
                change={changeStyle}
                reset={() => {
                  setStyle(classic);
                  setAnnouncement('Diseño restablecido.');
                }}
              />
            </div>
          </div>
          <QRDisplay
            art={art}
            demo={demo}
            error={error}
            contrast={printContrast(style.ink, style.paper)}
            fixContrast={() => changeStyle(suggestPrintColors(style.ink, style.paper))}
            sampleName={demoSource[type]}
            editContent={() => {
              setTab('content');
              requestAnimationFrame(() => {
                const input = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(
                  '#panel-content .content-fields input, #panel-content .content-fields textarea',
                );
                input?.focus();
              });
            }}
            modules={matrix?.size || 0}
            filename={guides[type].slug}
            modal={modal}
          />
        </div>
        <span className="sr-only" role="status">
          {announcement}
        </span>
      </section>
      <TemplateGallery active={activeTemplate?.id} onApplyTemplate={pickTemplate} />
      <dialog
        ref={choice}
        className="template-dialog"
        aria-labelledby="choose-template"
        aria-describedby="choose-description"
        onClose={() => setPending(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) choice.current?.close();
        }}
      >
        <div className="template-dialog-inner">
          <button
            type="button"
            className="icon-button close-choice"
            aria-label="Cerrar"
            onClick={() => choice.current?.close()}
          >
            <FiX />
          </button>
          <h2 id="choose-template">{pending?.name}</h2>
          <p id="choose-description">
            Podés aplicar el diseño a tu contenido o editar la plantilla con los datos del ejemplo.
          </p>
          <button
            type="button"
            className="primary-choice"
            onClick={() => pending && applyTemplate(pending, false)}
          >
            Usar solo el diseño
          </button>
          <button
            type="button"
            className="other-choice"
            onClick={() => pending && applyTemplate(pending, true)}
          >
            Abrir el ejemplo completo
          </button>
        </div>
      </dialog>
    </>
  );
}
