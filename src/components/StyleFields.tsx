import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ReactNode, type Ref } from 'react';
import {
  FiCheck,
  FiChevronDown,
  FiDroplet,
  FiGrid,
  FiImage,
  FiLayout,
  FiRotateCcw,
  FiUpload,
  FiX,
} from 'react-icons/fi';
import type { EyeShape, Frame, ModuleShape, QRStyle } from '@/types/qr-types';
import {
  eyeChoices,
  frameChoices,
  hasFrameText,
  moduleChoices,
  palettes,
  type QRPalette,
} from '@/utils/qr-design';
import { readLogo } from '@/utils/qr-files';
import './style-fields.css';

type Props = { style: QRStyle; change: (patch: Partial<QRStyle>) => void; reset: () => void };
type SectionId = 'frame' | 'colors' | 'modules' | 'logo';
const featuredPalettes = 8;

function FrameIcon({ frame }: { frame: Frame }) {
  const inner = (
    <path
      fill="currentColor"
      stroke="none"
      d="M16 10h5v5h-5zm7 0h5v5h-5zm-7 7h5v5h-5zm7 0h2v2h-2zm3 2h2v3h-2z"
    />
  );
  const line = 'M10 4h24v23H10z';
  const contours: Record<Frame, ReactNode> = {
    none: null,
    outline: <path d={line} />,
    double: (
      <>
        <path d="M8 2h28v27H8z" />
        <path d={line} />
      </>
    ),
    band: (
      <>
        <path d="M10 4h24v26H10z" />
        <path d="M10 24h24v6H10z" fill="currentColor" stroke="none" />
      </>
    ),
    ticket: (
      <>
        <path d="M8 3h28v7a3 3 0 0 0 0 6v14H8V16a3 3 0 0 0 0-6z" />
        <path strokeDasharray="2 2" d="M10 24h24" />
      </>
    ),
    poster: (
      <>
        <path d="M9 2h26v28H9z" />
        <path d="M12 5h11M12 7h7M12 25h16" strokeWidth="2" />
      </>
    ),
    arch: <path d="M9 29V15a13 13 0 0 1 26 0v14z" />,
    stamp: (
      <>
        <path strokeDasharray="1.5 2.2" strokeWidth="2.7" d="M8 2h28v28H8z" />
        <path d="M11 5h22v22H11z" />
      </>
    ),
    label: <path d="m8 9 6-6h16l6 6v14l-6 6H14l-6-6z" />,
    plaque: (
      <>
        <path d="M12 2h20q0 4 4 4v20q-4 0-4 4H12q0-4-4-4V6q4 0 4-4z" />
        <path d="M13 6h18v20H13z" strokeWidth=".8" />
      </>
    ),
  };
  return (
    <svg
      width="44"
      height="32"
      viewBox="0 0 44 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.45"
    >
      {contours[frame]}
      {inner}
    </svg>
  );
}

function ModuleIcon({ shape }: { shape: ModuleShape }) {
  const modules = [
    [1, 1],
    [8, 1],
    [15, 1],
    [1, 8],
    [15, 8],
    [1, 15],
    [8, 15],
    [15, 15],
  ];
  return (
    <svg viewBox="0 0 22 22" width="26" height="26" fill="currentColor" aria-hidden="true">
      {shape === 'fluid' ? (
        <path d="M3.7 1h14.6A2.7 2.7 0 0 1 21 3.7v4.6a2.7 2.7 0 1 1-5.4 0v-1A1.4 1.4 0 0 0 14.2 6H7.8A1.8 1.8 0 0 0 6 7.8v6.4A1.8 1.8 0 0 0 7.8 16h3.5a2.5 2.5 0 0 1 0 5H3.7A2.7 2.7 0 0 1 1 18.3V3.7A2.7 2.7 0 0 1 3.7 1Zm14.6 15a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2Z" />
      ) : (
        modules.map(([x, y]) => {
          if (shape === 'dots') return <circle key={x + '-' + y} cx={x + 2.75} cy={y + 2.75} r="2.65" />;
          if (shape === 'diamond')
            return (
              <path
                key={x + '-' + y}
                transform={'translate(' + x + ' ' + y + ')'}
                d="m2.8 0 2.8 2.8-2.8 2.8L0 2.8Z"
              />
            );
          if (shape === 'leaf')
            return (
              <path
                key={x + '-' + y}
                transform={'translate(' + x + ' ' + y + ')'}
                d="M0 0h2.6q3 0 3 3v2.6H3q-3 0-3-3z"
              />
            );
          return (
            <rect
              key={x + '-' + y}
              x={x}
              y={y}
              width="5.6"
              height="5.6"
              rx={shape === 'rounded' ? 1.65 : 0}
            />
          );
        })
      )}
    </svg>
  );
}

function EyeIcon({ shape }: { shape: EyeShape }) {
  if (shape === 'auto') return <FiGrid size={21} aria-hidden="true" />;
  const r = { square: 0, soft: 4.5, round: 11 }[shape];
  return (
    <svg width="25" height="25" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <rect x="8" y="8" width="8" height="8" rx={Math.min(r, 4)} fill="currentColor" />
    </svg>
  );
}

function Choices<T extends string>({
  label,
  name,
  choices,
  selected,
  onChange,
  icon,
  layout,
}: {
  label: string;
  name: string;
  choices: readonly { id: T; label: string }[];
  selected: T;
  onChange: (value: T) => void;
  icon: (value: T) => ReactNode;
  layout: string;
}) {
  return (
    <fieldset className="sd-group">
      <legend>{label}</legend>
      <div className={'sd-grid ' + layout}>
        {choices.map((option) => (
          <label key={option.id} className="sd-option">
            <input
              className="sd-radio"
              type="radio"
              name={name}
              value={option.id}
              checked={selected === option.id}
              onChange={() => onChange(option.id)}
            />
            <span className="sd-choice">
              <span className="sd-choice-icon">{icon(option.id)}</span>
              <span>{option.label}</span>
              <FiCheck className="sd-check" aria-hidden="true" />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Section({
  name,
  title,
  icon,
  summary,
  open,
  toggle,
  children,
}: {
  name: string;
  title: string;
  icon: ReactNode;
  summary: ReactNode;
  open: boolean;
  toggle: () => void;
  children: ReactNode;
}) {
  return (
    <section className={'sd-section' + (open ? ' is-open' : '')}>
      <h3>
        <button
          type="button"
          className="sd-section-toggle"
          aria-expanded={open}
          aria-controls={name + '-panel'}
          onClick={toggle}
        >
          <span className="sd-heading-icon" aria-hidden="true">
            {icon}
          </span>
          <span id={name + '-title'}>{title}</span>
          <small className="sd-summary">{summary}</small>
          <FiChevronDown className="sd-chevron" aria-hidden="true" />
        </button>
      </h3>
      <div id={name + '-panel'} className="sd-panel" aria-labelledby={name + '-title'} hidden={!open}>
        {open && children}
      </div>
    </section>
  );
}

function fullHex(raw: string) {
  const digits = raw.trim().replace(/^#/, '');
  if (/^[a-f\d]{6}$/i.test(digits)) return '#' + digits.toLowerCase();
  if (/^[a-f\d]{3}$/i.test(digits)) return '#' + [...digits.toLowerCase()].map((ch) => ch + ch).join('');
  return null;
}

function ColorField({
  id,
  label,
  color,
  onChange,
}: {
  id: string;
  label: string;
  color: string;
  onChange: (hex: string) => void;
}) {
  const [entry, setEntry] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const commit = (value: string) => {
    const hex = fullHex(value);
    setEntry(null);
    setInvalid(!hex);
    if (hex && hex !== color) onChange(hex);
  };
  return (
    <div className="sd-color-field">
      <label className="sd-field-label" htmlFor={id}>
        {label}
      </label>
      <span className="sd-color-control">
        <input
          type="color"
          aria-label={'Selector de color para ' + label.toLowerCase()}
          value={color}
          onChange={(e) => {
            setEntry(null);
            setInvalid(false);
            onChange(e.target.value);
          }}
        />
        <input
          id={id}
          className="sd-hex"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={entry ?? color.toUpperCase()}
          maxLength={8}
          aria-describedby={invalid ? id + '-hint' : undefined}
          onFocus={() => setEntry(color.toUpperCase())}
          onChange={(e) => {
            const value = e.target.value;
            setEntry(value);
            setInvalid(false);
            if (/^#?[a-f\d]{6}$/i.test(value)) onChange(fullHex(value)!);
          }}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
        />
      </span>
      {invalid && (
        <small className="sd-color-error" role="status" id={id + '-hint'}>
          Usá tres o seis dígitos hexadecimales.
        </small>
      )}
    </div>
  );
}

function PaletteStrip({ ink, accent, paper }: Pick<QRPalette, 'ink' | 'accent' | 'paper'>) {
  return (
    <span className="sd-strips" aria-hidden="true">
      <i style={{ backgroundColor: ink }} />
      <i style={{ backgroundColor: accent }} />
      <i style={{ backgroundColor: paper }} />
    </span>
  );
}

function PrintField({
  id,
  label,
  value,
  limit,
  placeholder,
  onChange,
  inputRef,
}: {
  id: string;
  label: string;
  value: string;
  limit: number;
  placeholder: string;
  onChange: (value: string) => void;
  inputRef?: Ref<HTMLTextAreaElement>;
}) {
  const nearLimit = value.length >= limit - 20;
  return (
    <div>
      <div className="sd-text-label">
        <label className="sd-field-label" htmlFor={id}>
          {label}
        </label>
        {nearLimit && (
          <small id={id + '-count'}>
            {value.length} de {limit}
          </small>
        )}
      </div>
      <textarea
        ref={inputRef}
        id={id}
        rows={2}
        value={value}
        maxLength={limit}
        placeholder={placeholder}
        aria-describedby={nearLimit ? id + '-count' : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default function StyleFields({ style, change, reset }: Props) {
  const groupId = useId();
  const [section, setSection] = useState<SectionId | null>('frame');
  const [allPalettes, setAllPalettes] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const upload = useRef<HTMLInputElement>(null);
  const titleInput = useRef<HTMLTextAreaElement>(null);
  const revision = useRef(0);
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  const toggle = (id: SectionId) => setSection((old) => (old === id ? null : id));
  const palette = palettes.find(
    (p) => p.ink === style.ink && p.paper === style.paper && p.accent === style.accent,
  );
  const favorites = palettes.slice(0, featuredPalettes);
  if (palette && !favorites.includes(palette)) favorites[favorites.length - 1] = palette;
  const shownPalettes = allPalettes ? palettes : favorites;
  const frameName = frameChoices.find((f) => f.id === style.frame)?.label;
  const shapeName = moduleChoices.find((s) => s.id === style.shape)?.label;
  const eyeName = eyeChoices.find((e) => e.id === style.eyes)?.label;
  async function chooseLogo(file?: File) {
    if (!file) return;
    const current = ++revision.current;
    setError('');
    setUploading(true);
    try {
      const logo = await readLogo(file);
      if (revision.current === current) change({ logo });
    } catch (err) {
      if (revision.current === current)
        setError(err instanceof Error ? err.message : 'Probá con otra imagen.');
    } finally {
      if (revision.current === current) setUploading(false);
    }
  }
  function clearUpload() {
    revision.current++;
    setError('');
    setUploading(false);
    setDragging(false);
  }
  return (
    <div className="sd-design">
      <div className="sd-sections">
        <Section
          name={groupId + '-frame'}
          title="Marco y texto"
          icon={<FiLayout />}
          summary={frameName}
          open={section === 'frame'}
          toggle={() => toggle('frame')}
        >
          <Choices
            label="Marco"
            name={groupId + '-frame-choice'}
            layout="sd-frames"
            choices={frameChoices}
            selected={style.frame}
            icon={(frame) => <FrameIcon frame={frame} />}
            onChange={(frame) => change({ frame })}
          />
          {hasFrameText(style.frame) ? (
            <div className="sd-texts">
              <PrintField
                id="design-title"
                label="Título"
                inputRef={titleInput}
                value={style.title}
                limit={80}
                placeholder="Nombre o título"
                onChange={(title) => change({ title })}
              />
              <PrintField
                id="caption"
                label="Texto del marco"
                value={style.caption}
                limit={140}
                placeholder="Por ejemplo, Ver la carta"
                onChange={(caption) => change({ caption })}
              />
            </div>
          ) : (
            <button
              type="button"
              className="sd-text-action"
              onClick={() => {
                change({ frame: 'label' });
                requestAnimationFrame(() => titleInput.current?.focus());
              }}
            >
              Agregar texto con el marco Etiqueta
            </button>
          )}
        </Section>
        <Section
          name={groupId + '-colors'}
          title="Colores"
          icon={<FiDroplet />}
          summary={
            <>
              <PaletteStrip {...style} />
              {palette?.name ?? 'Personalizados'}
            </>
          }
          open={section === 'colors'}
          toggle={() => toggle('colors')}
        >
          <fieldset className="sd-group">
            <legend>Paletas</legend>
            <div className="sd-grid sd-palettes">
              {shownPalettes.map((p) => (
                <label className="sd-option" key={p.name}>
                  <input
                    className="sd-radio"
                    type="radio"
                    name={groupId + '-palette'}
                    value={p.name}
                    checked={p === palette}
                    onChange={() => change({ ink: p.ink, paper: p.paper, accent: p.accent })}
                  />
                  <span className="sd-palette">
                    <PaletteStrip {...p} />
                    <span>{p.name}</span>
                    <FiCheck className="sd-check" aria-hidden="true" />
                  </span>
                </label>
              ))}
            </div>
            <button
              type="button"
              className="sd-more"
              aria-expanded={allPalettes}
              onClick={() => setAllPalettes(!allPalettes)}
            >
              {allPalettes ? 'Ver menos paletas' : 'Ver las ' + palettes.length + ' paletas'}
              <FiChevronDown aria-hidden="true" />
            </button>
          </fieldset>
          <div className="sd-colors">
            <ColorField
              id="design-ink"
              label="Tinta"
              color={style.ink}
              onChange={(ink) => change({ ink })}
            />
            <ColorField
              id="design-paper"
              label="Fondo"
              color={style.paper}
              onChange={(paper) => change({ paper })}
            />
            {style.frame !== 'none' && (
              <ColorField
                id="design-accent"
                label="Acento del marco"
                color={style.accent}
                onChange={(accent) => change({ accent })}
              />
            )}
          </div>
        </Section>
        <Section
          name={groupId + '-modules'}
          title="Módulos y esquinas"
          icon={<FiGrid />}
          summary={shapeName + ' · ' + eyeName}
          open={section === 'modules'}
          toggle={() => toggle('modules')}
        >
          <Choices
            label="Forma de los módulos"
            name={groupId + '-shape'}
            layout="sd-modules"
            choices={moduleChoices}
            selected={style.shape}
            icon={(shape) => <ModuleIcon shape={shape} />}
            onChange={(shape) => change({ shape })}
          />
          <Choices
            label="Forma de las esquinas"
            name={groupId + '-eyes'}
            layout="sd-eyes"
            choices={eyeChoices}
            selected={style.eyes}
            icon={(shape) => <EyeIcon shape={shape} />}
            onChange={(eyes) => change({ eyes })}
          />
        </Section>
        <Section
          name={groupId + '-logo'}
          title="Logo"
          icon={<FiImage />}
          summary={style.logo ? 'Logo propio' : 'Sin logo'}
          open={section === 'logo'}
          toggle={() => toggle('logo')}
        >
          <input
            className="sd-file"
            type="file"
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
            <div className="sd-uploaded">
              <Image unoptimized src={style.logo} alt="Logo seleccionado" width={40} height={40} />
              <button type="button" onClick={() => upload.current?.click()}>
                Cambiar logo
              </button>
              <button
                type="button"
                className="sd-remove"
                aria-label="Quitar logo"
                onClick={() => {
                  clearUpload();
                  change({ logo: '' });
                }}
              >
                <FiX />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={'sd-drop' + (dragging ? ' is-dragging' : '')}
              onClick={() => upload.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void chooseLogo(e.dataTransfer.files[0]);
              }}
            >
              <FiUpload aria-hidden="true" />
              <span>
                <strong>{dragging ? 'Soltá tu imagen' : 'Subir imagen'}</strong>
                <small>PNG, JPG o WebP · hasta 3 MB</small>
              </span>
            </button>
          )}
          {uploading && (
            <p className="sd-upload-status" role="status">
              Preparando imagen…
            </p>
          )}
          {error && (
            <p className="sd-color-error" role="alert">
              {error}
            </p>
          )}
        </Section>
      </div>
      <button
        type="button"
        className="sd-reset"
        onClick={() => {
          clearUpload();
          reset();
        }}
      >
        <FiRotateCcw aria-hidden="true" />
        Restablecer diseño
      </button>
    </div>
  );
}
