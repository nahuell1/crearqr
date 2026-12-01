import Image from 'next/image';
import { useSyncExternalStore, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { FiAlertCircle, FiChevronDown, FiDownload, FiMaximize, FiShare2, FiX } from 'react-icons/fi';
import { LuScanLine } from 'react-icons/lu';
import { ART_WIDTH, type QRArtwork } from '@/utils/qr-graphics';
import { printAdvice } from '@/utils/qr-contrast';
import { exportQR, saveFile } from '@/utils/qr-files';

type Props = {
  art: QRArtwork | null;
  demo: boolean;
  error: string;
  contrast: number;
  fixContrast: () => void;
  sampleName?: string;
  editContent: () => void;
  filename: string;
  modules: number;
  modal: RefObject<HTMLDialogElement | null>;
};

const subscribe = () => () => {};
function supportsSharing() {
  try {
    return (
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [new File([''], 'qr.png', { type: 'image/png' })] })
    );
  } catch {
    return false;
  }
}

export default function QRDisplay({
  art,
  demo,
  error,
  contrast,
  fixContrast,
  sampleName,
  editContent,
  filename,
  modules,
  modal,
}: Props) {
  const [format, setFormat] = useState<'png' | 'svg'>('png');
  const [width, setWidth] = useState(1024);
  const [working, setWorking] = useState(false);
  const notice = useRef<HTMLParagraphElement>(null);
  const zoomNotice = useRef<HTMLParagraphElement>(null);
  const canShare = useSyncExternalStore(subscribe, supportsSharing, () => false);
  const job = useRef(0);
  const canExport = !!art && !demo && !error;
  const advice = printAdvice(contrast);
  function announce(message: string) {
    for (const area of [notice.current, zoomNotice.current]) {
      if (area) area.textContent = message;
    }
  }
  useLayoutEffect(() => {
    job.current++;
    announce('');
  }, [art, format, width, filename]);
  async function run(share: boolean) {
    if (!art || !canExport || working) return;
    const revision = job.current;
    setWorking(true);
    announce('');
    try {
      const kind = share ? 'png' : format;
      const blob = await exportQR(art, kind, width);
      if (job.current !== revision) return;
      const name = 'crearqr-' + filename + '.' + kind;
      if (share)
        await navigator.share({
          title: 'Mi código QR',
          files: [new File([blob], name, { type: 'image/png' })],
        });
      else {
        saveFile(blob, name);
        announce('Descarga iniciada en ' + kind.toUpperCase() + '.');
      }
    } catch (e) {
      if (job.current === revision && !(e instanceof Error && e.name === 'AbortError'))
        announce('No se pudo preparar el archivo. Volvé a intentar.');
    } finally {
      setWorking(false);
    }
  }
  const qrImage = art && (
    <Image
      unoptimized
      loading="eager"
      className="qr-paper"
      src={art.src}
      width={ART_WIDTH}
      height={art.height}
      alt={demo ? 'Código QR de ejemplo' : 'Tu código QR personalizado'}
      draggable="false"
    />
  );
  function settings(enlarged: boolean) {
    const id = enlarged ? 'zoom-width' : 'export-width';
    return (
      <>
        <div className="export-settings">
          <fieldset>
            <legend>Formato</legend>
            <div className="format-options">
              {(['png', 'svg'] as const).map((f) => (
                <button type="button" key={f} aria-pressed={format === f} onClick={() => setFormat(f)}>
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </fieldset>
          {format === 'png' ? (
            <div className="export-size">
              <label htmlFor={id}>Ancho de imagen</label>
              <div className="select-wrap">
                <select id={id} value={width} onChange={(e) => setWidth(Number(e.target.value))}>
                  {[512, 1024, 2048].map((n) => (
                    <option value={n} key={n}>
                      {n} px
                    </option>
                  ))}
                </select>
                <FiChevronDown />
              </div>
            </div>
          ) : (
            <div className="vector-note">
              <span>Escala</span>
              <strong>Vector escalable</strong>
            </div>
          )}
        </div>
        <div className="export-actions">
          <button
            type="button"
            className="download-button"
            disabled={!canExport || working}
            onClick={() => void run(false)}
          >
            <FiDownload />
            {working ? 'Preparando…' : 'Descargar QR'}
          </button>
          {canShare && (
            <button
              type="button"
              className="share-button"
              title="Compartir PNG"
              aria-label="Compartir PNG"
              disabled={!canExport || working}
              onClick={() => void run(true)}
            >
              <FiShare2 />
            </button>
          )}
        </div>
        <p className="export-notice" role="status" ref={enlarged ? zoomNotice : notice} />
      </>
    );
  }
  const colorNote = advice !== 'ok' && art && (
    <div className="quality warning" role="status">
      <FiAlertCircle aria-hidden="true" />
      <span>
        {advice === 'low'
          ? 'El contraste es bajo. Podés descargar el QR con estos colores.'
          : 'Tinta clara sobre fondo oscuro. Algunos lectores funcionan mejor con los colores invertidos.'}{' '}
        <button type="button" onClick={fixContrast}>
          {advice === 'low' ? 'Mejorar contraste' : 'Invertir colores'}
        </button>
      </span>
    </div>
  );
  function edit() {
    if (modal.current?.open) modal.current.close();
    editContent();
  }
  return (
    <aside className="preview-panel panel" id="vista-previa" aria-labelledby="preview-title">
      <div className="preview-head">
        <h3 id="preview-title">Vista previa</h3>
        {art && (
          <button
            type="button"
            className="zoom-button"
            onClick={() => modal.current?.showModal()}
            aria-label="Ampliar vista previa"
          >
            <FiMaximize aria-hidden="true" />
            <span>Ampliar</span>
          </button>
        )}
      </div>
      <div className="preview-board">
        {qrImage || (
          <div className="blank-qr">
            <LuScanLine aria-hidden="true" />
            <span>Revisá el contenido</span>
          </div>
        )}
      </div>
      <div className="preview-body">
        <div className="proof-caption" role="status">
          {error ? (
            <span className="field-error">{error}</span>
          ) : demo ? (
            <span>
              QR de muestra ·{' '}
              <button type="button" onClick={edit}>
                Ingresá tu contenido
              </button>
            </span>
          ) : sampleName ? (
            <span>
              Datos de ejemplo ·{' '}
              <button type="button" onClick={edit}>
                Editar contenido
              </button>
            </span>
          ) : (
            <span>
              {modules > 65 ? 'QR denso. Probalo al tamaño de impresión.' : 'Listo para descargar'}
            </span>
          )}
          {art && !error && (
            <span className="proof-size">
              {format === 'png'
                ? width + ' × ' + Math.round((width * art.height) / ART_WIDTH) + ' px'
                : 'SVG'}
            </span>
          )}
        </div>
        {colorNote}
        {settings(false)}
      </div>
      <dialog
        ref={modal}
        className="preview-dialog"
        aria-labelledby="zoom-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <div className="dialog-inner">
          <div className="preview-head">
            <h2 id="zoom-title">{demo ? 'QR de muestra' : 'Tu código QR'}</h2>
            <button
              type="button"
              className="icon-button"
              aria-label="Cerrar vista ampliada"
              onClick={() => modal.current?.close()}
            >
              <FiX />
            </button>
          </div>
          <div className="expanded-board">{qrImage}</div>
          <div className="preview-body">
            {demo && (
              <button type="button" className="inline-link" onClick={edit}>
                Ingresá tu contenido
              </button>
            )}
            {colorNote}
            {settings(true)}
          </div>
        </div>
      </dialog>
    </aside>
  );
}
