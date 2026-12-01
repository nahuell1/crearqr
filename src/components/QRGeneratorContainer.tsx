'use client';

import Image from 'next/image';
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { FiEdit3, FiEye, FiLock, FiSliders } from 'react-icons/fi';
import { LuLightbulb } from 'react-icons/lu';
import type { Drafts, QRGeneratorType, QRStyle, UpdateDraft } from '@/types/qr-types';
import { contentFor, emptyDrafts, examples, updateWiFi } from '@/utils/qr-utils';
import { classic, printContrast, templates } from '@/utils/qr-design';
import { createMatrix, renderQR } from '@/utils/qr-graphics';
import { guides, SITE } from '@/utils/qr-guides';
import ContentFields from './ContentFields';
import QRTypeSelector from './QRTypeSelector';
import StyleFields from './StyleFields';
import QRDisplay from './QRDisplay';
import TemplateGallery from './TemplateGallery';

export default function QRGeneratorContainer({
  initialType = 'url',
}: {
  initialType?: QRGeneratorType;
}) {
  const [type, setType] = useState<QRGeneratorType>(initialType);
  const [drafts, setDrafts] = useState(emptyDrafts);
  const [style, setStyle] = useState<QRStyle>(classic);
  const [tab, setTab] = useState<'content' | 'style'>('content');
  const [announcement, setAnnouncement] = useState('');
  const modal = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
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
        ? 'Hay demasiados datos para este QR. Acortá el contenido o quitá el logo.'
        : '';
  const update: UpdateDraft = (key, patch) =>
    setDrafts((prev) => ({
      ...prev,
      [key]:
        key === 'wifi'
          ? updateWiFi(prev.wifi, patch as Partial<Drafts['wifi']>)
          : { ...prev[key], ...patch },
    }));
  const changeStyle = (patch: Partial<QRStyle>) => setStyle((old) => ({ ...old, ...patch }));
  function applyTemplate(next: QRStyle, name: string) {
    setStyle((old) => ({ ...next, logo: old.logo }));
    setAnnouncement('Plantilla aplicada: ' + name + '.');
    setTab(result.status === 'ready' ? 'style' : 'content');
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }
  function switchTabOnKey(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 'content' : e.key === 'End' ? 'style' : tab === 'content' ? 'style' : 'content';
    setTab(next);
    (next === 'content' ? contentTab : styleTab).current?.focus();
  }
  const activeTemplate = templates.find(
    (t) =>
      t.style.ink === style.ink &&
      t.style.paper === style.paper &&
      t.style.frame === style.frame &&
      t.style.shape === style.shape &&
      t.style.accent === style.accent &&
      t.style.caption === style.caption,
  );
  return (
    <>
      <span id="generator" aria-hidden="true" />
      <section className="editor-section" id="generador" aria-labelledby="editor-title">
        <div className="editor-heading section-heading">
          <h2 id="editor-title" ref={heading} tabIndex={-1}>
            Generador de QR<span>.</span>
          </h2>
          <span className="local-note">
            <FiLock aria-hidden="true" /> Tus datos quedan en tu navegador
          </span>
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
                  {result.status === 'ready' && art ? (
                    <Image unoptimized src={art.src} width={26} height={26} alt="" />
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
                    setAnnouncement('Ejemplo cargado. Podés editarlo.');
                  }}
                />
              </div>
              <div className="tip">
                <LuLightbulb aria-hidden="true" />
                <p>
                  <strong>Consejo</strong>
                  {guides[type].hint}
                </p>
              </div>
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
            fixContrast={() => changeStyle({ ink: classic.ink, paper: classic.paper })}
            modules={matrix?.size || 0}
            filename={guides[type].slug}
            modal={modal}
          />
        </div>
        <span className="sr-only" role="status">
          {announcement}
        </span>
      </section>
      <TemplateGallery active={activeTemplate?.id} onApply={applyTemplate} />
    </>
  );
}
