import { FiBookOpen, FiGrid, FiSliders } from 'react-icons/fi';
import Brand from './Brand';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="Navegación principal">
          <a href="#generador">
            <FiSliders />
            Generador
          </a>
          <a href="#plantillas">
            <FiGrid />
            Plantillas
          </a>
        </nav>
        <a className="guide-link" href="#guia">
          <FiBookOpen />
          <span>Guía rápida</span>
        </a>
      </div>
    </header>
  );
}
