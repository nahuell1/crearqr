import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiRotateCcw, FiUpload, FiX } from 'react-icons/fi';
import type { Frame, ModuleShape, QRStyle } from '@/types/qr-types';
import { palettes } from '@/utils/qr-design';
import { readLogo } from '@/utils/qr-files';

const shapes: [ModuleShape, string][] = [
  ['square', 'Cuadrados'],
  ['rounded', 'Suaves'],
  ['dots', 'Puntos'],
];
const frames: [Frame, string][] = [
  ['none', 'Sin marco'],
  ['outline', 'Contorno'],
  ['band', 'Banda'],
  ['ticket', 'Ticket'],
];

type Props = { style: QRStyle; change: (patch: Partial<QRStyle>) => void; reset: () => void };

export default function StyleFields({ style, change, reset }: Props) {
  const upload = useRef<HTMLInputElement>(null);
  const revision = useRef(0);
  const [error, setError] = useState('');
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  async function chooseLogo(file?: File) {
    if (!file) return;
    const current = ++revision.current;
    setError('');
    try {
      const logo = await readLogo(file);
      if (revision.current === current) change({ logo });
    } catch (err) {
      if (revision.current === current)
        setError(err instanceof Error ? err.message : 'Probá con otra imagen.');
    }
  }
  return (
    <div className="style-fields">
      <fieldset>
        <legend>Paleta de colores</legend>
        <div className="palette-row">
          {palettes.map((p) => (
            <button
              type="button"
              className="palette-choice"
              key={p.name}
              aria-label={'Paleta ' + p.name}
              title={p.name}
              aria-pressed={style.ink === p.ink && style.paper === p.paper && style.accent === p.accent}
              onClick={() => change({ ink: p.ink, paper: p.paper, accent: p.accent })}
            >
              <span
                style={{ background: 'linear-gradient(135deg,' + p.ink + ' 46%,' + p.accent + ' 46%)' }}
              />
              {style.ink === p.ink && style.paper === p.paper && style.accent === p.accent && (
                <FiCheck />
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="color-controls">
        {(
          [
            ['ink', 'Tinta'],
            ['paper', 'Fondo'],
            ['accent', 'Banda'],
          ] as const
        )
          .filter(([id]) => id !== 'accent' || style.frame === 'band')
          .map(([id, label]) => (
            <label className="color-control" key={id}>
              <span>{label}</span>
              <span className="color-input">
                <input
                  type="color"
                  value={style[id]}
                  onChange={(e) => change({ [id]: e.target.value })}
                />
                <span aria-hidden="true">{style[id].toUpperCase()}</span>
              </span>
            </label>
          ))}
      </div>
      <fieldset>
        <legend>Forma de los módulos</legend>
        <div className="option-row">
          {shapes.map(([id, name]) => (
            <button
              type="button"
              key={id}
              className="design-option"
              aria-pressed={style.shape === id}
              onClick={() => change({ shape: id })}
            >
              <span className={'module-demo ' + id} aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Marco</legend>
        <div className="option-row">
          {frames.map(([id, name]) => (
            <button
              type="button"
              key={id}
              className="design-option"
              aria-pressed={style.frame === id}
              onClick={() => change({ frame: id })}
            >
              <span className={'frame-demo ' + id} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      {(style.frame === 'band' || style.frame === 'ticket') && (
        <div className="field">
          <label htmlFor="caption">Texto del marco</label>
          <input
            id="caption"
            value={style.caption}
            maxLength={32}
            placeholder="Escaneame"
            onChange={(e) => change({ caption: e.target.value })}
          />
        </div>
      )}
      <div className="logo-field">
        <span className="field-title">
          Logo central <small>(opcional)</small>
        </span>
        <input
          type="file"
          className="sr-only"
          tabIndex={-1}
          aria-label="Archivo de logo"
          ref={upload}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            void chooseLogo(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {style.logo ? (
          <div className="uploaded">
            <Image unoptimized src={style.logo} alt="Logo seleccionado" width="36" height="36" />
            <button type="button" onClick={() => upload.current?.click()}>
              Cambiar logo
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Quitar logo"
              onClick={() => {
                revision.current++;
                change({ logo: '' });
              }}
            >
              <FiX />
            </button>
          </div>
        ) : (
          <button type="button" className="upload-button" onClick={() => upload.current?.click()}>
            <FiUpload />
            Subir imagen <span>PNG, JPG o WebP · 3 MB</span>
          </button>
        )}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        type="button"
        className="reset-button"
        onClick={() => {
          revision.current++;
          setError('');
          reset();
        }}
      >
        <FiRotateCcw />
        Restablecer diseño
      </button>
    </div>
  );
}
