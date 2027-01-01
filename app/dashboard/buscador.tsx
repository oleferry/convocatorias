'use client'
// ================================================================
//  Filtros del buscador de sugerencias
//
//  El matching (lib/matching.ts) decide QUÉ puede pedir el cliente; estos
//  filtros solo ayudan a encontrar dentro de eso. Trabajan en el navegador
//  sobre la lista entera que devuelve /api/suggestions, así que no cuestan
//  llamadas ni cambian lo que el cliente puede pedir.
// ================================================================
import { useState } from 'react'
import { T } from '@/lib/theme'
import { strip, tituloCorto } from '@/lib/matching'
import { eurosDeTexto } from '@/lib/concesiones'
import { daysLeft } from '@/lib/theme'

export type Ambito = 'estatal' | 'autonomica' | 'local' | 'europea' | 'privada'
export type TipoAyuda = 'subvencion' | 'prestamo' | 'premio' | 'beca'

export interface Filtros {
  texto: string
  ambitos: Ambito[]            // vacío = todos
  territorio: 'todo' | 'cerca'  // cerca = solo las acotadas a tu provincia o municipio
  plazo: 'todos' | '7' | '30' | '90'
  importeMin: string            // euros, texto del input
  soloConImporte: boolean       // solo las que dicen cuánto recibe cada beneficiario
  tipos: TipoAyuda[]
  sector: string                // descripción de sector BDNS, '' = todos
  ocultarGuardadas: boolean
  orden: 'relevancia' | 'plazo' | 'importe'
}

export const FILTROS_INICIALES: Filtros = {
  texto: '', ambitos: [], territorio: 'todo', plazo: 'todos', importeMin: '', soloConImporte: false,
  tipos: [], sector: '', ocultarGuardadas: false, orden: 'relevancia',
}

export const AMBITO_LABEL: Record<Ambito, string> = {
  estatal: '🏛️ Estatal', autonomica: '🗺️ Autonómica', local: '📍 Local', europea: '🇪🇺 Europea', privada: '🤝 Privada',
}
export const TIPO_LABEL: Record<TipoAyuda, string> = {
  subvencion: 'Subvención', prestamo: 'Préstamo / financiación', premio: 'Premio / concurso', beca: 'Beca',
}

export function ambitoDe(c: any): Ambito {
  if (c.fuente === 'europea') return 'europea'
  if (c.fuente && c.fuente !== 'bdns') return 'privada'
  const n = String(c.nivel1 || '').toUpperCase()
  if (n === 'ESTATAL') return 'estatal'
  if (n === 'LOCAL') return 'local'
  return 'autonomica'
}

/** Tipo de ayuda leído del título y la finalidad (la BDNS no lo trae en la fila del catálogo). */
export function tipoDe(c: any): TipoAyuda {
  const s = strip([c.titulo, c.finalidad].filter(Boolean).join(' '))
  if (/\bprestamo|\bcredito|financiacion reembolsable|\baval|\bgarantia/.test(s)) return 'prestamo'
  if (/\bpremio|\bconcurso|\bgalardon|\breconocimiento/.test(s)) return 'premio'
  if (/\bbeca/.test(s)) return 'beca'
  return 'subvencion'
}

/** Euros por beneficiario, si el resumen lo pudo sacar de las bases. Nunca el presupuesto total. */
export function importeDe(c: any): number | null {
  return eurosDeTexto(c.importe_beneficiario)
}

export function sectoresDe(c: any): string[] {
  const s = (c.sectores || []) as { descripcion?: string }[]
  // Listas largas = "todos los sectores": no sirven para filtrar (mismo criterio que el matching).
  if (s.length === 0 || s.length > 8) return []
  return s.map(x => (x.descripcion || '').trim()).filter(Boolean)
}

export function aplicarFiltros(lista: any[], f: Filtros): any[] {
  const q = strip(f.texto.trim())
  const min = parseFloat(f.importeMin.replace(/\./g, '').replace(',', '.'))
  const out = lista.filter(c => {
    if (f.ocultarGuardadas && c.estadoPropio) return false
    if (f.ambitos.length && !f.ambitos.includes(ambitoDe(c))) return false
    if (f.territorio === 'cerca' && !/Tu provincia|Tu municipio/.test(c.matchReason || '')) return false
    if (f.plazo !== 'todos') {
      const d = daysLeft(c.fecha_fin)
      if (d == null || d > parseInt(f.plazo, 10)) return false
    }
    const imp = importeDe(c)
    if (f.soloConImporte && imp == null) return false
    if (isFinite(min) && min > 0 && (imp == null || imp < min)) return false
    if (f.tipos.length && !f.tipos.includes(tipoDe(c))) return false
    if (f.sector && !sectoresDe(c).includes(f.sector)) return false
    if (q) {
      const hay = strip([c.titulo, tituloCorto(c.titulo), c.resumen_periodista, c.organo, c.finalidad, c.codigo_bdns].filter(Boolean).join(' '))
      if (!q.split(/\s+/).every(p => hay.includes(p))) return false
    }
    return true
  })
  const plazo = (c: any) => c.fecha_fin || '9999-12-31'
  if (f.orden === 'plazo') out.sort((a, b) => plazo(a).localeCompare(plazo(b)))
  else if (f.orden === 'importe') out.sort((a, b) => (importeDe(b) ?? -1) - (importeDe(a) ?? -1))
  else out.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0) || plazo(a).localeCompare(plazo(b)))
  return out
}

export function filtrosActivos(f: Filtros): number {
  return [f.texto.trim(), f.ambitos.length, f.territorio !== 'todo', f.plazo !== 'todos', f.importeMin.trim(),
    f.soloConImporte, f.tipos.length, f.sector, f.ocultarGuardadas].filter(Boolean).length
}

// ─── UI ──────────────────────────────────────────────────────────────────────
const chip = (on: boolean): React.CSSProperties => ({
  padding: '5px 11px', borderRadius: 999, cursor: 'pointer', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap',
  border: `1px solid ${on ? T.gold : T.border}`, background: on ? T.goldSoft : 'transparent', color: on ? T.gold : T.inkLight,
})
const input: React.CSSProperties = {
  padding: '7px 10px', borderRadius: 8, border: `1px solid ${T.border}`, background: T.navy, color: T.ink,
  fontSize: 12.5, fontFamily: 'inherit', outline: 'none',
}
const etiqueta: React.CSSProperties = { fontSize: 10.5, fontWeight: 800, color: T.inkMuted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }

function toggle<X>(arr: X[], v: X): X[] { return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v] }

export function BarraFiltros({ filtros, setFiltros, lista }: { filtros: Filtros; setFiltros: (f: Filtros) => void; lista: any[] }) {
  const set = (p: Partial<Filtros>) => setFiltros({ ...filtros, ...p })
  // Solo se ofrecen las opciones que existen en la lista, con su recuento.
  const ambitos = (Object.keys(AMBITO_LABEL) as Ambito[]).map(a => [a, lista.filter(c => ambitoDe(c) === a).length] as const).filter(([, n]) => n > 0)
  const tipos = (Object.keys(TIPO_LABEL) as TipoAyuda[]).map(t => [t, lista.filter(c => tipoDe(c) === t).length] as const).filter(([, n]) => n > 0)
  const sectorCount = new Map<string, number>()
  for (const c of lista) for (const s of sectoresDe(c)) sectorCount.set(s, (sectorCount.get(s) || 0) + 1)
  const sectores = [...sectorCount.entries()].sort((a, b) => b[1] - a[1])
  const n = filtrosActivos(filtros)
  const [abiertos, setAbiertos] = useState(false)  // solo cuenta en móvil: ocupaban la pantalla entera

  return (
    <div style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, padding: '14px 16px', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={filtros.texto} onChange={e => set({ texto: e.target.value })} placeholder="🔍 Buscar por palabra, organismo o código BDNS…"
          style={{ ...input, flex: '1 1 260px', minWidth: 0, fontSize: 13.5, padding: '9px 12px' }} />
        <select value={filtros.orden} onChange={e => set({ orden: e.target.value as Filtros['orden'] })} style={input}>
          <option value="relevancia">Orden: más afines</option>
          <option value="plazo">Orden: cierran antes</option>
          <option value="importe">Orden: más importe</option>
        </select>
        <button className="solo-movil" onClick={() => setAbiertos(!abiertos)} aria-expanded={abiertos} style={{ ...chip(abiertos), minHeight: 40, alignItems: 'center' }}>{abiertos ? 'Ocultar filtros' : 'Más filtros'}</button>
        {n > 0 && <button onClick={() => setFiltros(FILTROS_INICIALES)} style={{ ...chip(false), color: T.red, borderColor: T.red }}>✕ Quitar filtros ({n})</button>}
      </div>

      <div className={`filtros-cuerpo${abiertos ? ' abierto' : ''}`} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        <div>
          <div style={etiqueta}>Ámbito</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {ambitos.map(([a, k]) => <button key={a} onClick={() => set({ ambitos: toggle(filtros.ambitos, a) })} style={chip(filtros.ambitos.includes(a))}>{AMBITO_LABEL[a]} · {k}</button>)}
          </div>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, fontSize: 12, color: T.inkLight, cursor: 'pointer' }}>
            <input type="checkbox" checked={filtros.territorio === 'cerca'} onChange={e => set({ territorio: e.target.checked ? 'cerca' : 'todo' })} />
            Solo las de mi provincia o municipio
          </label>
        </div>

        <div>
          <div style={etiqueta}>Plazo</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {([['todos', 'Todos'], ['7', '≤ 7 días'], ['30', '≤ 30 días'], ['90', '≤ 3 meses']] as const).map(([v, l]) =>
              <button key={v} onClick={() => set({ plazo: v })} style={chip(filtros.plazo === v)}>{l}</button>)}
          </div>
        </div>

        <div>
          <div style={etiqueta}>Importe por beneficiario</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input value={filtros.importeMin} onChange={e => set({ importeMin: e.target.value.replace(/[^\d.,]/g, '') })} inputMode="numeric"
              placeholder="Mínimo, en €" style={{ ...input, width: 130 }} />
          </div>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 8, fontSize: 12, color: T.inkLight, cursor: 'pointer' }}>
            <input type="checkbox" checked={filtros.soloConImporte} onChange={e => set({ soloConImporte: e.target.checked })} />
            Solo las que dicen cuánto se recibe
          </label>
        </div>

        <div>
          <div style={etiqueta}>Tipo</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {tipos.map(([t, k]) => <button key={t} onClick={() => set({ tipos: toggle(filtros.tipos, t) })} style={chip(filtros.tipos.includes(t))}>{TIPO_LABEL[t]} · {k}</button>)}
          </div>
        </div>

        {sectores.length > 0 && (
          <div>
            <div style={etiqueta}>Sector</div>
            <select value={filtros.sector} onChange={e => set({ sector: e.target.value })} style={{ ...input, width: '100%' }}>
              <option value="">Todos los sectores</option>
              {sectores.map(([s, k]) => <option key={s} value={s}>{s.length > 60 ? s.slice(0, 57) + '…' : s} ({k})</option>)}
            </select>
          </div>
        )}

        <div>
          <div style={etiqueta}>Expediente</div>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, color: T.inkLight, cursor: 'pointer' }}>
            <input type="checkbox" checked={filtros.ocultarGuardadas} onChange={e => set({ ocultarGuardadas: e.target.checked })} />
            Ocultar las que ya tengo guardadas
          </label>
          <div style={{ fontSize: 11, color: T.inkMuted, marginTop: 6, lineHeight: 1.45 }}>Las presentadas, concedidas y denegadas no salen nunca: ya están en el expediente.</div>
        </div>
      </div>
    </div>
  )
}
