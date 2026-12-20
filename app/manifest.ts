import type { MetadataRoute } from 'next'

// Para "Añadir a pantalla de inicio" / instalar como app. iOS usa el
// apple-touch-icon de los metadatos (layout.tsx); Android y escritorio, esto.
// Los iconos son cuadrados y opacos a propósito: logo.png es rectangular y con
// fondo transparente, e iOS lo pintaba sobre negro o no lo usaba.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'DamePerrasPerro',
    short_name: 'DamePerras',
    description: 'La IA que rastrea ayudas, subvenciones y convocatorias antes de que se te escapen.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#E6A800',
    theme_color: '#12312A',
    lang: 'es-ES',
    icons: [
      { src: '/icons/icon-192-v2.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512-maskable-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
