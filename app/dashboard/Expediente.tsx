'use client'
// ================================================================
//  Expediente del cliente: lo que ha pedido y cómo ha acabado
//
//  Es la misma tabla `grants`, vista de otra forma: solo las presentadas,
//  concedidas y denegadas de un cliente, con la entidad que la da y los
//  importes. Las concedidas pueden venir solas de la BDNS (por NIF); las
//  presentadas y las denegadas no son públicas y se apuntan a mano.
// ================================================================
import { useState } from 'react'
import type { Grant, Organization, GrantStatus } from '@/lib/types'
import { STATUS_META } from '@/lib/types'
import { T, FONT_DISPLAY } from '@/lib/theme'
import { eurosDeTexto } from '@/lib/concesiones'

const ESTADOS: GrantStatus[] = ['presentada', 'resuelta_positiva', 'resuelta_negativa']

// Punto de miles siempre: toLocaleString('es-ES') no lo pone con 4 cifras ("3000 €").
const eur = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'
const fecha = (d?: string | null) => d ? new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

function csv(rows: Grant[], org: Organization) {
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const head = ['Cliente', 'Convocatoria', 'Entidad', 'Estado', 'Importe solicitado', 'Importe concedido', 'Fecha resolución', 'Código BDNS', 'Origen']
  const lines = rows.map(g => [org.name, g.titulo, g.organismo, STATUS_META[g.status].label.replace(/\s*🎉/, ''), g.importe_solicitado, g.resultado_importe,
    g.resultado_fecha, g.codigo_bdns, g.source === 'bdns_concesion' ? 'BDNS' : 'A mano'].map(esc).join(';'))
  // BOM para que Excel abra bien las tildes; punto y coma, que es lo que espera Excel en español.
  const blob = new Blob(['﻿' + [head.map(esc).join(';'), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `expediente-${org.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function Expediente({ org, grants, onOpen, onAdd, onReload }: {
  org: Organization
  grants: Grant[]                       // ya filtradas a este cliente
  onOpen: (g: Grant) => void
  onAdd: (status: GrantStatus) => void
  onReload: () => Promise<void>
}) {
  const [estado, setEstado] = useState<GrantStatus | 'todas'>('todas')
  const [nif, setNif] = useState(org.nif || '')
  const [sync, setSync] = useState<{ loading: boolean; msg: string; error: boolean } | null>(null)

  const exp = grants.filter(g => ESTADOS.includes(g.status))
  const filas = exp
    .filter(g => estado === 'todas' || g.status === estado)
    .sort((a, b) => (b.resultado_fecha || b.updated_at || '').localeCompare(a.resultado_fecha || a.updated_at || ''))

  const de = (s: GrantStatus) => exp.filter(g => g.status === s)
  const suma = (gs: Grant[], k: 'importe_solicitado' | 'resultado_importe') => gs.reduce((t, g) => t + (eurosDeTexto(g[k]) || 0), 0)
  const concedidas = de('resuelta_positiva'), denegadas = de('resuelta_negativa'), presentadas = de('presentada')
  const resueltas = concedidas.length + denegadas.length

  async function traerConcesiones() {
    setSync({ loading: true, msg: 'Buscando en la BDNS…', error: false })
    try {
      const res = await fetch('/api/concesiones', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orgId: org.id, ...(nif.trim() !== (org.nif || '') ? { nif: nif.trim() } : {}) }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d?.error || 'No se pudo consultar la BDNS')
      await onReload()
      const partes = [`${d.encontradas} concesión${d.encontradas !== 1 ? 'es' : ''} en la BDNS (${d.total})`]
      if (d.nuevas) partes.push(`${d.nuevas} nueva${d.nuevas !== 1 ? 's' : ''}`)
      if (d.actualizadas) partes.push(`${d.actualizadas} que tenías como presentada${d.actualizadas !== 1 ? 's' : ''} ya figuran como concedida${d.actualizadas !== 1 ? 's' : ''}`)
      if (!d.nuevas && !d.actualizadas && d.encontradas) partes.push('ya estaban todas apuntadas')
      setSync({ loading: false, msg: partes.join(' · '), error: false })
    } catch (e: any) {
      setSync({ loading: false, msg: e?.message || 'Error', error: true })
    }
  }

  const tarjeta = (label: string, n: number, importe: string, color: string) => (
    <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: '12px 14px' }}>
      <div style={{ fontSize: 11, color: T.inkMuted, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{n}</div>
      <div style={{ fontSize: 12.5, color: T.inkLight, fontVariantNumeric: 'tabular-nums' }}>{importe}</div>
    </div>
  )
  const th: React.CSSProperties = { textAlign: 'left', padding: '9px 10px', fontSize: 11, color: T.inkMuted, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${T.border}`, whiteSpace: 'nowrap' }
  const td: React.CSSProperties = { padding: '10px', fontSize: 13, color: T.inkMid, borderBottom: `1px solid ${T.border}`, verticalAlign: 'top' }

  return (
    <div className="lados" style={{ padding: '16px 24px 32px' }}>
      {/* NIF y BDNS */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: '12px 14px', marginBottom: 14 }}>
        <span style={{ fontSize: 13, color: T.inkLight }}>NIF de <strong style={{ color: T.gold }}>{org.emoji} {org.name}</strong></span>
        <input value={nif} onChange={e => setNif(e.target.value.toUpperCase())} placeholder="B12345678"
          style={{ padding: '7px 10px', borderRadius: 8, border: `1px solid ${T.border}`, background: T.navy, color: T.ink, fontSize: 13, width: 130, fontFamily: 'inherit' }} />
        <button onClick={traerConcesiones} disabled={!nif.trim() || !!sync?.loading}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: nif.trim() ? T.gold : T.inkMuted, color: T.inkOnAccent, fontWeight: 800, fontSize: 12.5, cursor: nif.trim() ? 'pointer' : 'not-allowed' }}>
          {sync?.loading ? 'Buscando…' : '⬇ Traer concesiones de la BDNS'}
        </button>
        {sync && !sync.loading && <span style={{ fontSize: 12.5, color: sync.error ? T.red : T.green }}>{sync.msg}</span>}
        <span style={{ fontSize: 11.5, color: T.inkMuted, flexBasis: '100%' }}>La BDNS publica las ayudas concedidas. Las presentadas y las denegadas no son públicas: apúntalas a mano.</span>
      </div>

      {/* Resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 14 }}>
        {tarjeta('Presentadas', presentadas.length, `${eur(suma(presentadas, 'importe_solicitado'))} solicitados`, T.ink)}
        {tarjeta('Concedidas', concedidas.length, `${eur(suma(concedidas, 'resultado_importe'))} concedidos`, T.green)}
        {tarjeta('Denegadas', denegadas.length, `${eur(suma(denegadas, 'importe_solicitado'))} solicitados`, T.red)}
        {tarjeta('Éxito', resueltas ? Math.round(concedidas.length / resueltas * 100) : 0, resueltas ? `% de ${resueltas} resueltas` : 'sin resueltas aún', T.gold)}
      </div>

      {/* Filtro y acciones */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        {(['todas', ...ESTADOS] as const).map(s => {
          const on = estado === s
          const n = s === 'todas' ? exp.length : de(s).length
          return <button key={s} onClick={() => setEstado(s)} style={{
            padding: '5px 11px', borderRadius: 999, cursor: 'pointer', fontSize: 12, fontWeight: 700,
            border: `1px solid ${on ? T.gold : T.border}`, background: on ? T.goldSoft : 'transparent', color: on ? T.gold : T.inkLight,
          }}>{s === 'todas' ? 'Todas' : STATUS_META[s].label.replace(/\s*🎉/, '')} · {n}</button>
        })}
        <div style={{ flex: 1 }} />
        <button onClick={() => onAdd('presentada')} style={{ padding: '7px 12px', borderRadius: 8, border: `1px solid ${T.gold}`, background: 'transparent', color: T.gold, fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}>+ Apuntar solicitud</button>
        {exp.length > 0 && <button onClick={() => csv(filas, org)} style={{ padding: '7px 12px', borderRadius: 8, border: `1px solid ${T.border}`, background: 'transparent', color: T.inkLight, fontWeight: 700, fontSize: 12.5, cursor: 'pointer' }}>⤓ Excel (CSV)</button>}
      </div>

      {filas.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: T.inkMuted }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>🗂️</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: T.inkLight, marginBottom: 6 }}>{exp.length ? 'Nada en este estado' : 'Expediente vacío'}</div>
          <div style={{ fontSize: 13 }}>Trae sus concesiones de la BDNS con el NIF, o cambia a «Presentada» una convocatoria de su lista.</div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto', background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
            <thead><tr>
              <th style={th}>Convocatoria</th><th style={th}>Entidad</th><th style={th}>Estado</th>
              <th style={{ ...th, textAlign: 'right' }}>Solicitado</th><th style={{ ...th, textAlign: 'right' }}>Concedido</th><th style={th}>Resolución</th>
            </tr></thead>
            <tbody>
              {filas.map(g => {
                const m = STATUS_META[g.status]
                return (
                  <tr key={g.id} onClick={() => onOpen(g)} style={{ cursor: 'pointer' }}>
                    <td style={{ ...td, color: T.ink, fontWeight: 600, maxWidth: 380 }}>
                      {g.titulo}
                      <div style={{ fontSize: 11, color: T.inkMuted, fontWeight: 400, marginTop: 2 }}>
                        {g.source === 'bdns_concesion' ? '⬇ BDNS' : '✍️ A mano'}{g.codigo_bdns ? ` · ${g.codigo_bdns}` : ''}
                      </div>
                    </td>
                    <td style={td}>{g.organismo || '—'}</td>
                    <td style={td}><span style={{ padding: '3px 8px', borderRadius: 6, background: m.bg, color: m.color, fontSize: 11.5, fontWeight: 700, whiteSpace: 'nowrap' }}>{m.icon} {m.label.replace(/\s*🎉/, '')}</span></td>
                    <td style={{ ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{g.importe_solicitado || '—'}</td>
                    <td style={{ ...td, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', color: g.status === 'resuelta_positiva' ? T.green : T.inkMid, fontWeight: g.status === 'resuelta_positiva' ? 700 : 400 }}>{g.resultado_importe || '—'}</td>
                    <td style={{ ...td, whiteSpace: 'nowrap' }}>{fecha(g.resultado_fecha)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
