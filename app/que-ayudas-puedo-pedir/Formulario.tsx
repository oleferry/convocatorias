'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { T, FONT } from '@/lib/theme'
import { TIPO_ENTIDAD_META } from '@/lib/types'
import { track } from '@/lib/eventos'
import { buscarActividad, type ItemCatalogo, type ResultadoActividad } from '@/lib/actividades'
import { perfilAQuery, type PerfilRapido } from '@/lib/perfil-rapido'

const campo: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '12px 13px', borderRadius: 9, border: `1px solid ${T.borderMid}`,
  background: T.bgSidebar, color: T.ink, fontSize: 16, fontFamily: FONT,
}
const etiqueta: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 700, color: T.inkMid, marginBottom: 6 }

/** Tres preguntas y a ver ayudas. El resultado lo pinta el servidor a partir de la URL. */
export default function Formulario({ inicial, provincias }: { inicial: PerfilRapido | null; provincias: string[] }) {
  const router = useRouter()
  const [cnae, setCnae] = useState<ItemCatalogo[]>([])
  const [texto, setTexto] = useState(inicial?.negocio || '')
  const [elegida, setElegida] = useState<{ c: string; nombre: string } | null>(inicial ? { c: inicial.cnae, nombre: inicial.negocio } : null)
  const [provincia, setProvincia] = useState(inicial?.provincia || '')
  const [tipo, setTipo] = useState<string>(inicial?.tipo || 'autonomo')
  const [aviso, setAviso] = useState('')

  useEffect(() => { fetch('/data/cnae.json').then(r => r.json()).then(setCnae).catch(() => setAviso('No se ha podido cargar la lista de actividades. Recarga la página.')) }, [])

  const opciones = elegida ? [] : buscarActividad(cnae, texto, 8)
  const elige = (x: ResultadoActividad) => { const nombre = (x.nombre || x.d).slice(0, 60); setElegida({ c: x.c, nombre }); setTexto(nombre); setAviso('') }

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!elegida) return setAviso(opciones.length ? 'Elige tu actividad en la lista.' : 'No encuentro esa actividad. Prueba con otra palabra.')
    if (!provincia) return setAviso('Elige tu provincia.')
    setAviso('')
    track('prueba_sin_cuenta', { cnae: elegida.c, provincia, tipo })
    router.push(`/que-ayudas-puedo-pedir?${perfilAQuery({ cnae: elegida.c, negocio: elegida.nombre, provincia, tipo: tipo as PerfilRapido['tipo'] })}#resultado`)
  }

  return (
    <form onSubmit={enviar} style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 14, padding: 20, display: 'grid', gap: 16 }}>
      <div>
        <label htmlFor="actividad" style={etiqueta}>¿A qué te dedicas?</label>
        <input id="actividad" value={texto} autoComplete="off" placeholder="Óptica, bar, fontanero, tienda de ropa…" style={campo}
          onChange={e => { setTexto(e.target.value); setElegida(null); setAviso('') }} />
        {opciones.length > 0 && (
          <div style={{ border: `1px solid ${T.borderMid}`, borderRadius: 9, marginTop: 6, overflow: 'hidden' }}>
            {opciones.map((x, i) => (
              <button type="button" key={x.c + (x.nombre || '')} onClick={() => elige(x)} style={{
                display: 'block', width: '100%', textAlign: 'left', padding: '11px 13px', border: 'none', cursor: 'pointer',
                borderTop: i ? `1px solid ${T.border}` : 'none', background: T.bgSidebar, color: T.ink, fontSize: 14.5,
              }}>
                <b>{x.nombre || x.d}</b>
                {x.nombre && <span style={{ display: 'block', fontSize: 12, color: T.inkLight, marginTop: 2 }}>{x.d}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <div>
          <label htmlFor="provincia" style={etiqueta}>¿Dónde?</label>
          <select id="provincia" value={provincia} onChange={e => { setProvincia(e.target.value); setAviso('') }} style={campo}>
            <option value="">Elige provincia…</option>
            {provincias.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="tipo" style={etiqueta}>¿Qué eres?</label>
          <select id="tipo" value={tipo} onChange={e => setTipo(e.target.value)} style={campo}>
            {Object.entries(TIPO_ENTIDAD_META).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      {aviso && <div role="alert" style={{ color: T.red, fontSize: 14, fontWeight: 600 }}>{aviso}</div>}
      <button type="submit" style={{ padding: 14, borderRadius: 10, border: 'none', background: T.gold, color: T.inkOnAccent, fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>
        🐾 Ver mis ayudas
      </button>
    </form>
  )
}
