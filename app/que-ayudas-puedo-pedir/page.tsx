import type { Metadata } from 'next'
import Link from 'next/link'
import { T, FONT_DISPLAY } from '@/lib/theme'
import { ccaaSlug } from '@/lib/geo'
import { fetchGrantsForPerfil } from '@/lib/public-grants'
import { leerPerfil, perfilAQuery } from '@/lib/perfil-rapido'
import provincias from '@/public/data/provincias.json'
import { PageShell, GrantCard } from '../ayudas/ui'
import Formulario from './Formulario'

// Probar antes de registrarse. Hasta ahora había que crear cuenta, confirmar el
// correo y rellenar un perfil entero para ver la primera ayuda: de 16 altas, 6
// llegaron (05/10/2026). Aquí son tres preguntas y el mismo matching del panel.
type Busqueda = Record<string, string | string[] | undefined>

export function generateMetadata({ searchParams }: { searchParams: Busqueda }): Metadata {
  return {
    title: '¿Qué ayudas puedo pedir? Compruébalo sin registrarte',
    description: 'Di a qué te dedicas y dónde estás, y mira qué subvenciones abiertas puede pedir tu negocio. Gratis y sin crear cuenta. Datos de la BDNS, actualizados a diario.',
    alternates: { canonical: '/que-ayudas-puedo-pedir' },
    // Cada combinación de respuestas es una URL: solo se indexa la página limpia.
    ...(Object.keys(searchParams).length ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function Page({ searchParams }: { searchParams: Busqueda }) {
  const perfil = leerPerfil(k => searchParams[k])
  const prov = perfil && provincias.find(p => p.n === perfil.provincia)
  const res = perfil && prov ? await fetchGrantsForPerfil(perfil, prov.ccaa) : null
  const registro = perfil ? `/auth?modo=registro&${perfilAQuery(perfil)}` : '/auth?modo=registro'
  const h2: React.CSSProperties = { fontFamily: FONT_DISPLAY, fontSize: 25, fontWeight: 700, margin: '0 0 6px' }
  const lista: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 10, margin: '14px 0 32px' }

  return (
    <PageShell>
      <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 34, lineHeight: 1.12, fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.01em' }}>¿Qué ayudas puedo pedir?</h1>
      <p style={{ fontSize: 16, color: T.inkMid, lineHeight: 1.6, maxWidth: 620, margin: '0 0 20px' }}>
        Tres preguntas y te enseño las convocatorias abiertas que encajan con tu negocio. Sin cuenta y sin dejar el correo.
      </p>
      {/* La clave lo monta de nuevo si cambia la URL (atrás, enlace compartido). */}
      <Formulario key={perfil ? perfilAQuery(perfil) : 'vacio'} inicial={perfil} provincias={provincias.map(p => p.n)} />

      {perfil && prov && (
        <div id="resultado" style={{ marginTop: 36, scrollMarginTop: 16 }}>
          {!res ? (
            <p style={{ color: T.red }}>Ahora mismo no puedo consultar las convocatorias. Prueba otra vez en un rato.</p>
          ) : (
            <>
              <h2 style={h2}>
                {res.encajan.length
                  ? `${res.encajan.length} ${res.encajan.length === 1 ? 'ayuda abierta encaja' : 'ayudas abiertas encajan'} contigo`
                  : 'Hoy no hay ninguna abierta para tu sector'}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: T.inkLight }}>{perfil.negocio || `CNAE ${perfil.cnae}`} · {perfil.provincia}</p>
              {res.encajan.length > 0 && <div style={lista}>{res.encajan.slice(0, 20).map(g => <GrantCard key={g.codigo_bdns} grant={g} />)}</div>}
              {res.encajan.length > 20 && <p style={{ fontSize: 14, color: T.inkMid }}>Y {res.encajan.length - 20} más: las ves todas con una cuenta gratis.</p>}

              <div style={{ background: T.goldSoft, border: `1px solid ${T.gold}`, borderRadius: 14, padding: 20, margin: '20px 0 32px' }}>
                <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>{res.encajan.length ? 'Cada semana salen nuevas' : 'Salen nuevas cada semana'}</div>
                <p style={{ margin: '0 0 14px', fontSize: 14.5, color: T.inkMid, lineHeight: 1.55 }}>
                  Con una cuenta gratis te mando cada lunes las que encajen con {perfil.negocio ? `tu negocio (${perfil.negocio.toLowerCase()})` : 'tu negocio'}. Lo que has puesto aquí ya va relleno.
                </p>
                <Link href={registro} style={{ display: 'inline-block', padding: '12px 22px', borderRadius: 9, background: T.gold, color: T.inkOnAccent, fontWeight: 800, fontSize: 15, textDecoration: 'none' }}>Avísame gratis →</Link>
              </div>

              {res.generales.length > 0 && (
                <>
                  <h2 style={h2}>Otras que podrías mirar</h2>
                  <p style={{ margin: 0, fontSize: 14, color: T.inkLight }}>No son específicas de tu sector, y algunas no publican su plazo: comprueba en la web oficial que siguen abiertas.</p>
                  <div style={lista}>{res.generales.slice(0, 10).map(g => <GrantCard key={g.codigo_bdns} grant={g} />)}</div>
                </>
              )}
              <Link href={`/ayudas/${ccaaSlug(prov.ccaa)}`} style={{ color: T.gold, fontWeight: 700, fontSize: 14.5, textDecoration: 'none' }}>Ver todas las abiertas en {prov.ccaa} →</Link>
            </>
          )}
        </div>
      )}
    </PageShell>
  )
}
