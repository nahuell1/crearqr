# CrearQR

Editor de códigos QR estáticos en español de Argentina. Genera enlaces, chats de WhatsApp, redes Wi-Fi, texto, email y SMS en el navegador. Permite elegir colores, módulos, marcos, texto y un logo local. La vista previa y las descargas PNG y SVG usan el mismo diseño.

## Desarrollo

Usá Node.js 22 LTS, versión 22.13 o posterior de esa rama.

```sh
npm ci
npm run dev
```

Abrí [localhost:3000](http://localhost:3000).

## Verificación y producción

```sh
npm test
npm run lint
npm run build
npm start
```

El proyecto usa Next.js, React, TypeScript y qrcode. Se despliega en el proyecto existente de Vercel. La portada y las seis páginas en `/qr/` se generan como HTML estático. El sitemap y las URL canónicas usan `https://crearqr.com.ar`. Los despliegues de vista previa declaran `noindex`.

El editor mantiene los borradores en memoria. Para redes Wi-Fi abiertas borra la clave al cambiar la seguridad y el serializador omite el campo `P`.

[Licencia MIT](LICENSE)
