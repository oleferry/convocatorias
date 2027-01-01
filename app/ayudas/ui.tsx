import Link from 'next/link'
import { T, FONT, FONT_DISPLAY, daysLeft, urgency } from '@/lib/theme'
import { APP_URL } from '@/lib/site'
import { JsonLd } from '@/lib/json-ld'
import { grantPath, type PublicGrantCard } from '@/lib/public-grants'

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: FONT, color: T.ink }}>
      <div style={{ background: T.navy, padding: '16px 24px' }}>
        <div style={{ maxWidth: 880, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
            <span style={{ fontSize: 20 }}>🐾</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 700, color: '#FFF' }}>
              Dame<span style={{ color: T.gold }}>Perras</span>Perro
            </span>
          </Link>
        </div>
      </div>
      <div style={{ maxWidth: 880, margin: '0 auto', padding: '32px 24px 72px' }}>
        {children}
      </div>
      <PieLegal />
    </div>
  )
}

/** Enlaces legales del pie. La LSSI exige que el aviso legal sea accesible desde toda la web. */
export function PieLegal() {
  const a: React.CSSProperties = { color: T.inkMuted, textDecoration: 'none' }
  return (
    <div style={{ borderTop: `1px solid ${T.border}`, padding: '20px 24px', fontSize: 12.5 }}>
      <div style={{ maxWidth: 880, margin: '0 auto', display: 'flex', gap: 16, flexWrap: 'wrap', color: T.inkMuted }}>
        <Link href="/aviso-legal" style={a}>Aviso legal</Link>
        <Link href="/privacidad" style={a}>Privacidad</Link>
        <Link href="/condiciones" style={a}>Condiciones de tramitación</Link>
        <a href="mailto:perro@dameperrasperro.es" style={a}>perro@dameperrasperro.es</a>
      </div>
    </div>
  )
}

// Migas de pan, con su marcado `BreadcrumbList` incluido.
//
// El JSON-LD sale de la MISMA lista que se pinta, y es la razón de que viva
// aquí y no en cada página: Google exige que los datos estructurados
// correspondan a lo que el usuario ve, y dos listas mantenidas por separado se
// desincronizan a la primera de cambio. Así no pueden.
//
// De todos los marcados posibles para este sitio, este es el que da resultado
// visible: Google pinta las migas en el resultado de búsqueda, en lugar de la
// URL. Un `MonetaryGrant` por convocatoria sería más vistoso de escribir y no
// se vería en ningún sitio.
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.label,
      // El último escalón es la página actual y va sin `item`: es donde estás,
      // no un sitio al que ir.
      ...(it.href ? { item: `${APP_URL}${it.href}` } : {}),
    })),
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div style={{ fontSize: 12.5, color: T.inkMuted, marginBottom: 18, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {items.map((it, i) => (
          <span key={i} style={{ display: 'flex', gap: 6 }}>
            {i > 0 && <span>/</span>}
            {it.href ? <Link href={it.href} style={{ color: T.inkLight, textDecoration: 'none' }}>{it.label}</Link> : <span>{it.label}</span>}
          </span>
        ))}
      </div>
    </>
  )
}

export function RegisterCta({ text }: { text: string }) {
  return (
    <div style={{
      background: T.goldSoft, border: `1px solid rgba(201,154,61,0.3)`, borderRadius: 12,
      padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      justifyContent: 'space-between', margin: '28px 0',
    }}>
      <p style={{ margin: 0, fontSize: 14, color: T.ink, maxWidth: 480 }}>{text}</p>
      <Link href="/que-ayudas-puedo-pedir" style={{
        padding: '10px 20px', borderRadius: 8, background: T.gold, color: T.inkOnAccent,
        fontWeight: 800, fontSize: 13.5, textDecoration: 'none', whiteSpace: 'nowrap',
      }}>¿Cuáles puedo pedir? →</Link>
    </div>
  )
}

function PlazoTag({ fechaFin }: { fechaFin: string | null }) {
  if (!fechaFin) return <span style={{ fontSize: 12, color: T.inkMuted }}>Sin plazo fijo — consulta la web oficial</span>
  const d = daysLeft(fechaFin)
  const u = urgency(d)
  if (d !== null && d < 0) return null
  return <span style={{ fontSize: 12, fontWeight: 700, color: u.color }}>{u.label ? `Cierra en ${u.label}` : `Hasta ${fechaFin}`}</span>
}

export function GrantCard({ grant }: { grant: PublicGrantCard }) {
  return (
    <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: '18px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 6 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: T.ink, lineHeight: 1.35, flex: 1, minWidth: 220 }}>
          <Link href={grantPath(grant.codigo_bdns)} style={{ color: T.ink, textDecoration: 'none' }}>
            {grant.titulo}
          </Link>
        </h3>
        {grant.importe && (
          <span style={{ textAlign: 'right' }}>
            <span style={{ display: 'block', fontSize: 14, fontWeight: 800, color: T.gold, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
              {grant.importeEsTotal ? grant.importe : `hasta ${grant.importe}`}
            </span>
            {grant.importeEsTotal && (
              <span style={{ display: 'block', fontSize: 10.5, color: T.inkMuted }}>presupuesto total</span>
            )}
          </span>
        )}
      </div>
      {grant.organo && <p style={{ margin: '0 0 8px', fontSize: 13, color: T.inkLight }}>{grant.organo}</p>}
      {grant.finalidad && <p style={{ margin: '0 0 10px', fontSize: 13.5, color: T.inkMid, lineHeight: 1.55 }}>{grant.finalidad}</p>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <PlazoTag fechaFin={grant.fechaFin} />
        {grant.bases_url && (
          <a href={grant.bases_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13, color: T.gold, fontWeight: 700, textDecoration: 'none' }}>
            Ver bases oficiales →
          </a>
        )}
      </div>
    </div>
  )
}

// Listado de convocatorias, con su marcado `ItemList` incluido.
//
// Mismo razonamiento que Breadcrumb: la lista marcada y la lista pintada son la
// MISMA variable, así que no pueden contar cosas distintas.
//
// Cada elemento lleva solo lo que la tarjeta enseña y es un hecho: el título y
// la URL de su ficha en este sitio (/ayuda/<codigo>), que es adonde lleva el
// título de la tarjeta.
//
// Deliberadamente NO son `MonetaryGrant` ni `GovernmentService`. El importe que
// pinta la tarjeta a veces es "hasta X" por beneficiario y a veces el presupuesto
// total de la convocatoria; `amount` no distingue una cosa de la otra y le
// diríamos a quien lo lea que te dan el presupuesto entero. Y el plazo es a veces
// "sin plazo fijo". Mejor un dato de menos que uno falso.
export function GrantList({ name, grants }: { name: string; grants: PublicGrantCard[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: grants.length,
    itemListElement: grants.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: g.titulo,
      url: `${APP_URL}${grantPath(g.codigo_bdns)}`,
    })),
  }

  return (
    <>
      <JsonLd data={jsonLd} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
        {grants.map(g => <GrantCard key={g.codigo_bdns} grant={g} />)}
      </div>
    </>
  )
}

export function EmptyState({ message, backHref, backLabel }: { message: string; backHref: string; backLabel: string }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 20px', color: T.inkMuted }}>
      <div style={{ fontSize: 40, marginBottom: 14 }}>🐾</div>
      <p style={{ fontSize: 14.5, marginBottom: 16 }}>{message}</p>
      <Link href={backHref} style={{ fontSize: 13.5, color: T.gold, fontWeight: 700, textDecoration: 'none' }}>{backLabel} →</Link>
    </div>
  )
}
