import Image from 'next/image';
import { useSyncExternalStore, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  FiAlertCircle,
  FiCheck,
  FiChevronDown,
  FiDownload,
  FiMaximize,
  FiShare2,
  FiX,
} from 'react-icons/fi';
import { LuScanLine } from 'react-icons/lu';
import type { QRArtwork } from '@/utils/qr-graphics';
import { exportQR, saveFile } from '@/utils/qr-files';

type Props = {
  art: QRArtwork | null;
  demo: boolean;
  error: string;
  contrast: number;
  fixContrast: () => void;
  filename: string;
  modules: number;
  modal: RefObject<HTMLDialogElement | null>;
};

const subscribe = () => () => {};
function supportsSharing() {
  return (
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File([''], 'qr.png', { type: 'image/png' })] })
  );
}

export default function QRDisplay({
  art,
  demo,
  error,
  contrast,
  fixContrast,
  filename,
  modules,
  modal,
}: Props) {
  const [format, setFormat] = useState<'png' | 'svg'>('png');
  const [width, setWidth] = useState(1024);
  const [working, setWorking] = useState(false);
  const notice = useRef<HTMLParagraphElement>(null);
  const canShare = useSyncExternalStore(subscribe, supportsSharing, () => false);
  const job = useRef(0);
  const low = contrast < 4.5;
  const valid = Boolean(art && !demo && !low && !error);
  function announce(message: string) {
    if (notice.current) notice.current.textContent = message;
  }
  useLayoutEffect(() => {
    job.current++;
    announce('');
  }, [art, format, width, filename]);
  async function run(share: boolean) {
    if (!art || !valid || working) return;
    const revision = job.current;
    setWorking(true);
    announce('');
    try {
      const kind = share ? 'png' : format;
      const blob = await exportQR(art, kind, width);
      if (job.current !== revision) return;
      const name = 'crearqr-' + filename + '.' + kind;
      if (share) {
        await navigator.share({
          title: 'Mi código QR',
          files: [new File([blob], name, { type: 'image/png' })],
        });
      } else {
        saveFile(blob, name);
        announce('Descarga iniciada en ' + kind.toUpperCase() + '.');
      }
    } catch (e) {
      if (job.current === revision && !(e instanceof Error && e.name === 'AbortError'))
        announce('La operación no se completó. Volvé a intentar la descarga.');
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
      width="320"
      height={art.height}
      alt={demo ? 'Código QR de ejemplo' : 'Tu código QR personalizado'}
      draggable="false"
    />
  );
  const showModal = () => {
    if (art && !modal.current?.open) modal.current?.showModal();
  };
  return (
    <aside className="preview-panel panel" id="vista-previa" aria-labelledby="preview-title">
      <div className="preview-head">
        <h3 id="preview-title">
          <LuScanLine aria-hidden="true" />
          Vista previa
        </h3>
        <span className={'state-pill ' + (valid ? 'live' : low || error ? 'review' : '')}>
          <i />
          {low || error ? 'Revisar' : demo ? 'Ejemplo' : 'En vivo'}
        </span>
      </div>
      <div className="preview-board">
        <span className="cross top-left" aria-hidden="true" />
        <span className="cross bottom-right" aria-hidden="true" />
        {qrImage || (
          <div className="blank-qr">
            <LuScanLine />
            <span>Revisá el contenido</span>
          </div>
        )}
        {art && (
          <button
            type="button"
            className="zoom-button"
            onClick={showModal}
            aria-label="Ampliar vista previa"
            title="Ampliar"
          >
            <FiMaximize />
          </button>
        )}
      </div>
      <div className="preview-body">
        {low ? (
          <div className="quality warning" role="status">
            <FiAlertCircle />
            <span>
              Usá tinta más oscura sobre un fondo claro.{' '}
              <button type="button" onClick={fixContrast}>
                Corregir contraste
              </button>
            </span>
          </div>
        ) : (
          <div className={'quality' + (error ? ' warning' : '')} role="status">
            {error ? <FiAlertCircle /> : <FiCheck />}
            <span>
              {error ||
                (demo
                  ? 'Completá el contenido para descargar tu QR.'
                  : modules > 65
                    ? 'Código denso. Preferí SVG o un PNG grande.'
                    : 'Buen contraste para escanear.')}
            </span>
          </div>
        )}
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
              <label htmlFor="export-width">Ancho</label>
              <div className="select-wrap">
                <select
                  id="export-width"
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                >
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
              <span>Tamaño</span>
              <strong>Vector escalable</strong>
            </div>
          )}
        </div>
        <div className="export-actions">
          <button
            type="button"
            className="download-button"
            disabled={!valid || working}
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
              disabled={!valid || working}
              onClick={() => void run(true)}
            >
              <FiShare2 />
            </button>
          )}
        </div>
        <p className="export-notice" role="status" ref={notice} />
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
            <h2 id="zoom-title">{demo ? 'QR de ejemplo' : 'Tu código QR'}</h2>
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
        </div>
      </dialog>
    </aside>
  );
}
