import Link from 'next/link';

export function BrandMark() {
  return (
    <svg viewBox="0 0 34 34" className="brand-mark" fill="none" aria-hidden="true">
      <rect width="34" height="34" rx="9" fill="currentColor" />
      <g stroke="#fff7ef" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M7 7h7v7H7zM20 7h7v7h-7zM7 20h7v7H7z" />
        <path d="M20 19v4h4v4h4" stroke="#ff9d76" strokeLinecap="square" />
      </g>
    </svg>
  );
}

export default function Brand() {
  return (
    <Link href="/" aria-label="CrearQR, inicio" className="brand">
      <BrandMark />
      <span>
        Crear<span>QR</span>
      </span>
    </Link>
  );
}
