import type { QRGeneratorType } from '../types/qr-types';

export const SITE = 'https://crearqr.com.ar';
export const types = ['url', 'whatsapp', 'wifi', 'text', 'email', 'sms'] as const;
type Guide = {
  slug: string;
  name: string;
  title: string;
  heading: string;
  emphasis: string;
  description: string;
  hint: string;
  question: string;
  answer: string;
};

export const guides: Record<QRGeneratorType, Guide> = {
  url: {
    slug: 'enlace',
    name: 'Enlace',
    title: 'Crear código QR para un enlace o sitio web',
    heading: 'Tu enlace,',
    emphasis: 'en un QR.',
    description:
      'Convertí la URL de tu web, menú o portfolio en un código QR personalizado. Descargalo en PNG para compartir o en SVG para imprimir.',
    hint: 'Usá la dirección definitiva. Si vas a cambiar un menú, actualizá el archivo detrás del mismo enlace.',
    question: '¿Puedo cambiar el destino después de imprimirlo?',
    answer:
      'La dirección queda escrita en el QR. Para renovar un menú sin reimprimirlo, usá una página propia con una dirección estable y actualizá su contenido.',
  },
  whatsapp: {
    slug: 'whatsapp',
    name: 'WhatsApp',
    title: 'Crear código QR para WhatsApp con mensaje',
    heading: 'Tu WhatsApp,',
    emphasis: 'a un escaneo.',
    description:
      'Creá un código QR que abre un chat de WhatsApp con tu número y un mensaje opcional. Personalizalo para tu negocio, vidriera o tarjeta.',
    hint: 'Incluí el código de país. Para un celular argentino, usá 54, el 9, el código de área sin 0 y el número sin 15.',
    question: '¿El mensaje se envía al escanear?',
    answer:
      'Se abre el chat con el texto que preparaste. La persona puede editarlo y decide cuándo enviarlo.',
  },
  wifi: {
    slug: 'wifi',
    name: 'Wi-Fi',
    title: 'Crear código QR para compartir Wi-Fi',
    heading: 'Tu red Wi-Fi,',
    emphasis: 'en un QR.',
    description:
      'Compartí una red Wi-Fi abierta, protegida u oculta con un código QR. Agregá un marco y descargalo para imprimir en tu casa o negocio.',
    hint: 'Para visitas, elegí una red de invitados. Quien tenga el QR de una red protegida puede leer sus credenciales.',
    question: '¿Qué guarda el QR de una red abierta?',
    answer:
      'Guarda el nombre de la red, el tipo de seguridad y, si lo elegiste, que está oculta. Al pasar a «Sin contraseña», se borra la clave anterior y se omite ese campo del código.',
  },
  text: {
    slug: 'texto',
    name: 'Texto',
    title: 'Crear código QR de texto sin conexión',
    heading: 'Tus palabras,',
    emphasis: 'en un QR.',
    description:
      'Convertí instrucciones, notas o un mensaje de texto en un QR que se puede leer sin conexión. Elegí colores y descargá tu diseño.',
    hint: 'Un mensaje breve produce un código menos denso y más fácil de leer en tamaños pequeños.',
    question: '¿Hace falta conexión para leer el texto?',
    answer:
      'El mensaje se guarda dentro del propio código. Se puede leer con un lector de QR aunque el teléfono esté sin conexión.',
  },
  email: {
    slug: 'email',
    name: 'Email',
    title: 'Crear código QR para enviar un email',
    heading: 'Tu correo,',
    emphasis: 'en un QR.',
    description:
      'Generá un QR que abre un email con destinatario, asunto y mensaje. Descargá una imagen personalizada para tus tarjetas y materiales impresos.',
    hint: 'Un asunto breve ayuda a reconocer los correos que llegan desde tu QR.',
    question: '¿Qué se abre al escanear un QR de email?',
    answer:
      'La aplicación de correo configurada abre un borrador con el destinatario y los campos que completaste. Quien lo escanea revisa y envía el mensaje.',
  },
  sms: {
    slug: 'sms',
    name: 'SMS',
    title: 'Crear código QR para enviar un SMS',
    heading: 'Un mensaje SMS,',
    emphasis: 'en un QR.',
    description:
      'Prepará un QR con número de teléfono y texto opcional para abrir la aplicación de SMS. Elegí un diseño y descargalo en PNG o SVG.',
    hint: 'Probá el QR en el teléfono que usarán tus visitantes. Cada aplicación de SMS puede interpretar el texto sugerido a su manera.',
    question: '¿Escanear el código envía el SMS automáticamente?',
    answer:
      'El QR abre la aplicación de mensajes. La persona confirma el envío y se aplica el plan de SMS de su línea.',
  },
};

export const commonQuestions = [
  {
    question: '¿Los códigos QR vencen?',
    answer:
      'Estos códigos son estáticos y no tienen fecha de vencimiento. Si apuntan a un enlace, ese sitio debe seguir disponible en la misma dirección.',
  },
  {
    question: '¿Qué formato conviene para imprimir?',
    answer:
      'Elegí SVG para cartelería o imprenta. Podés ampliarlo sin perder nitidez. Para mandar por chat, subir a redes o pegar en un documento, PNG es una opción práctica.',
  },
  {
    question: '¿Dónde quedan los datos que escribo?',
    answer:
      'El contenido del QR y el logo se procesan en tu navegador. Al cerrar o recargar la página se descarta el borrador. Quien escanee tu archivo podrá leer la información que hayas incluido.',
  },
  {
    question: '¿Cómo compruebo que se lee bien?',
    answer:
      'Escaneá una prueba al tamaño y a la distancia de uso. Usá tinta oscura sobre un fondo claro y conservá el margen libre alrededor del código al recortarlo.',
  },
];
