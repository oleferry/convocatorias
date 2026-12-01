// ================================================================
//  Concesiones de la BDNS por NIF del beneficiario
//
//  La BDNS publica cada ayuda concedida con el NIF del beneficiario:
//  GET /concesiones/busqueda?nifCif=B12345678 devuelve convocatoria, órgano,
//  importe y fecha. Con eso se rellena sola la parte "concedidas" del
//  expediente de cada cliente. Las presentadas y las denegadas no son
//  públicas: esas se apuntan a mano.
//
//  Comprobado el 01/12/2026: el parámetro es `nifCif` (con `nif` la API lo
//  ignora y devuelve todo el registro, 32 millones de filas). Las personas
//  físicas salen enmascaradas en el campo `beneficiario` ("***7089**"), pero
//  el filtro por NIF funciona igual.
// ================================================================
import { tituloCorto } from './matching'

const BASE = 'https://www.infosubvenciones.es/bdnstrans/api'

export interface ConcesionBDNS {
  id: number
  codConcesion: string
  fechaConcesion: string | null
  beneficiario: string
  instrumento: string | null
  importe: number | null
  ayudaEquivalente: number | null
  numeroConvocatoria: string | null
  convocatoria: string | null
  nivel1: string | null
  nivel2: string | null
  nivel3: string | null
  urlBR: string | null
}

/** NIF/CIF español normalizado (mayúsculas, sin espacios ni guiones), o null. */
export function normalizarNif(v?: string | null): string | null {
  const s = String(v || '').toUpperCase().replace(/[\s.\-]/g, '')
  // DNI (8 dígitos + letra), NIE (X/Y/Z + 7 dígitos + letra), CIF (letra + 7 dígitos + control).
  if (/^\d{8}[A-Z]$/.test(s) || /^[XYZ]\d{7}[A-Z]$/.test(s) || /^[ABCDEFGHJKLMNPQRSUVW]\d{7}[0-9A-J]$/.test(s)) return s
  return null
}

/**
 * Todas las concesiones de un NIF. Pagina de 50 en 50 y para en 20 páginas
 * (1.000 concesiones): una pyme normal tiene unas pocas; más que eso es un
 * ayuntamiento o una universidad, y no es el caso de uso.
 */
export async function concesionesPorNif(nif: string): Promise<ConcesionBDNS[]> {
  const out: ConcesionBDNS[] = []
  for (let page = 0; page < 20; page++) {
    const url = `${BASE}/concesiones/busqueda?vpd=GE&nifCif=${encodeURIComponent(nif)}&page=${page}&pageSize=50`
    const res = await fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`BDNS concesiones ${res.status}`)
    const data = await res.json()
    const content: ConcesionBDNS[] = data?.content || []
    out.push(...content)
    if (data?.last !== false || content.length === 0) break
  }
  return out
}

/** Nombre del órgano concedente, del más concreto al más general. */
export function organoConcesion(c: ConcesionBDNS): string {
  return c.nivel3 || c.nivel2 || c.nivel1 || ''
}

function ambitoDeNivel(nivel1?: string | null): 'local' | 'autonómico' | 'nacional' {
  const n = (nivel1 || '').toUpperCase()
  if (n === 'LOCAL') return 'local'
  if (n === 'AUTONOMICA') return 'autonómico'
  return 'nacional'
}

/** Fila de grants (expediente) para una concesión: estado concedida. */
export function concesionToGrant(c: ConcesionBDNS, userId: string, orgId: string) {
  const importe = c.importe ?? c.ayudaEquivalente
  return {
    user_id: userId,
    org_id: orgId,
    titulo: tituloCorto(c.convocatoria || `Concesión ${c.codConcesion}`),
    organismo: organoConcesion(c),
    tipo: 'publica' as const,
    ambito: ambitoDeNivel(c.nivel1),
    status: 'resuelta_positiva' as const,
    prioridad: 2,
    resultado_importe: importe != null ? formatoEuro(importe) : null,
    resultado_fecha: c.fechaConcesion || null,
    resultado_notas: c.instrumento ? `Instrumento: ${c.instrumento.trim()}` : null,
    url: c.urlBR || '',
    codigo_bdns: c.numeroConvocatoria || null,
    bdns_concesion_id: String(c.id),
    source: 'bdns_concesion' as const,
    auto_found: true,
    notas: `Concesión ${c.codConcesion} publicada en la BDNS.`,
  }
}

/** 1234.5 → "1.234,50 €" (las concesiones traen céntimos, a diferencia de los presupuestos). */
export function formatoEuro(n: number): string {
  const [ent, dec] = n.toFixed(2).split('.')
  return ent.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dec + ' €'
}

/**
 * "12.500 €", "hasta 3.000,50 euros", "1.200.000" → el número más alto que
 * aparezca, en euros. Para sumar importes del expediente y filtrar por
 * importe en el buscador, que guardan el importe como texto libre.
 */
export function eurosDeTexto(v?: string | number | null): number | null {
  if (v == null) return null
  if (typeof v === 'number') return isFinite(v) ? v : null
  const nums = String(v).match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g)
  if (!nums) return null
  let max: number | null = null
  for (const raw of nums) {
    const n = parseFloat(raw.replace(/\./g, '').replace(',', '.'))
    if (isFinite(n) && (max == null || n > max)) max = n
  }
  // "2,5 millones"
  if (max != null && /mill[oó]n/i.test(String(v)) && max < 1000) max *= 1_000_000
  return max
}
