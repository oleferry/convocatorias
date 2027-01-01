import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/react'
import './globals.css'
import { APP_URL } from '@/lib/site'
import { JsonLd } from '@/lib/json-ld'
import { TITULAR, EMAIL_CONTACTO, titularCompleto } from '@/lib/legal'

const SITE_NAME = 'DamePerrasPerro'
const TITLE = `${SITE_NAME} — El perro que encuentra las perras`
const DESCRIPTION = 'La IA que rastrea ayudas, subvenciones y convocatorias antes de que se te escapen.'

// Quién es el sitio, en datos estructurados, para buscadores y asistentes de IA.
//
// Solo lleva lo que el propio sitio ya dice de sí mismo: el nombre, la URL, el
// logo que sirve como icono y la descripción de los metadatos. Nada de
// `aggregateRating`, número de usuarios ni cifras: no hay reseñas que marcar.
// El correo sale de lib/legal.ts. La razón social y el NIF solo si la titular
// fuera una sociedad: hoy es una persona física, y su NIF va donde la ley lo
// exige (el aviso legal), no repartido por los datos estructurados.
//
// Los `@id` enlazan WebSite con su Organization sin repetirla; las migas y los
// listados de /ayudas van en sus propias páginas, no aquí.
const ORG_ID = `${APP_URL}/#organization`
const SITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: SITE_NAME,
      url: APP_URL,
      logo: `${APP_URL}/logo.png`,
      email: EMAIL_CONTACTO,
      ...(titularCompleto() && !TITULAR.personaFisica
        ? { legalName: TITULAR.razonSocial, taxID: TITULAR.nif }
        : {}),
    },
    {
      '@type': 'WebSite',
      '@id': `${APP_URL}/#website`,
      url: APP_URL,
      name: SITE_NAME,
      description: DESCRIPTION,
      inLanguage: 'es-ES',
      publisher: { '@id': ORG_ID },
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: TITLE, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  // iOS exige un PNG cuadrado y opaco de 180×180 para el icono de la pantalla
  // de inicio; logo.png (245×271, transparente) no le valía. Llevan versión en el
  // nombre porque iOS guarda el icono por URL y no lo vuelve a pedir: para
  // cambiarlo, regenerar con scripts/iconos.py subiendo la versión.
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icons/icon-192-v2.png', type: 'image/png', sizes: '192x192' }],
    apple: [{ url: '/icons/apple-touch-icon-v2.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: { capable: true, title: 'DamePerras', statusBarStyle: 'black-translucent' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: APP_URL,
    siteName: SITE_NAME,
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Sin esto env(safe-area-inset-*) vale 0 y la web instalada en iOS queda
  // debajo de la hora (ver app/globals.css).
  viewportFit: 'cover',
  themeColor: '#12312A',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <JsonLd data={SITE_JSON_LD} />
      </head>
      <body style={{
        margin: 0,
        fontFamily: "'Barlow', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
        background: '#12312A',
        minHeight: '100vh',
        color: '#F1EFE6',
      }}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
