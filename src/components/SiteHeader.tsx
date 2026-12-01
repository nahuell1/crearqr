import Brand from './Brand';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="Navegación principal">
          <a href="#generador">Editor</a>
          <a href="#plantillas">Plantillas</a>
          <a href="#guia">
            Guía<span className="wide-label"> rápida</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
