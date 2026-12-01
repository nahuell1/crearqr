# CrearQR

Editor de códigos QR estáticos en español de Argentina. Genera enlaces, chats de WhatsApp, redes Wi-Fi, texto, email y SMS en el navegador. Las 14 plantillas de la portada y el catálogo se generan con el mismo motor que la vista previa y las descargas PNG y SVG. Se pueden abrir como ejemplo completo o aplicar su diseño a datos propios.

El editor incluye 20 paletas, colores personalizados, seis formas de módulos, esquinas configurables, nueve marcos y la opción sin marco. Los marcos con texto ajustan el título y el rótulo en varias líneas. La recomendación de contraste es opcional y permite conservar cualquier combinación al descargar.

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
