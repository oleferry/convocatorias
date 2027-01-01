// ================================================================
//  Datos para las páginas públicas /ayudas/[ccaa]/[sector]: lee
//  directamente el catálogo `convocatorias_publicas` (lectura pública,
//  sin RLS) — sin coste de IA, es el mismo dato que ya ingiere el cron
//  diario. Pensado para Server Components estáticos/ISR.
// ================================================================
import { createPublicSupabase } from './supabase-server'
import { sectionLetter, esConcesionDirecta, esParaEmpresas } from './matching'
import { tituloCorto, formatEuro } from './matching'
import { matchGrant, strip, type PublicGrantRow } from './matching'
import type { Sector } from './sectores'
import type { Organization } from './types'
import type { PerfilRapido } from './perfil-rapido'

export interface PublicGrantCard {
  codigo_bdns: string
  titulo: string
  organo: string | null
  importe: string
  importeEsTotal: boolean
  finalidad: string | null
  fechaFin: string | null
  bases_url: string | null
  fuente: string | null
  sectorLabels: string[]
}

const SELECT_FIELDS = 'codigo_bdns,titulo,tipo_convocatoria,organo,nivel1,ccaa,presupuesto_total,finalidad,beneficiarios,sectores,bases_url,fecha_fin,fecha_inicio,fuente,resumen_periodista,importe_beneficiario'

/**
 * Lee TODAS las filas de una consulta, página a página.
 *
 * Supabase corta cada respuesta en 1.000 filas aunque se pida `.limit(5000)`, y
 * no avisa. El catálogo pasó de ahí y el recuento de /ayudas se quedó corto
 * (01/01/2027: decía 271 en Cataluña y su página listaba 305), igual que el
 * sitemap: las fichas que no cabían no se le ofrecían a Google.
 *
 * Avanza por las filas que llegan de verdad, no por las pedidas, para no
 * depender de cuál sea el tope. Ordena por la clave: sin orden fijo, dos páginas
 * pueden repetir unas filas y saltarse otras.
 */
async function todasLasFilas(consulta: () => any): Promise<{ data: any[] | null; error: any }> {
  const filas: any[] = []
  for (let vuelta = 0; vuelta < 50; vuelta++) {
    const { data, error } = await consulta().order('codigo_bdns').range(filas.length, filas.length + 999)
    if (error) return { data: null, error }
    if (!data?.length) break
    filas.push(...data)
  }
  return { data: filas, error: null }
}

function isOpen(fecha_fin: string | null, todayISO: string): boolean {
  return !fecha_fin || fecha_fin >= todayISO
}

function toCard(row: any): PublicGrantCard {
  return {
    codigo_bdns: row.codigo_bdns,
    titulo: tituloCorto(row.titulo),
    organo: row.organo,
    importe: row.importe_beneficiario || formatEuro(row.presupuesto_total),
    importeEsTotal: !row.importe_beneficiario && row.presupuesto_total != null,
    finalidad: row.resumen_periodista || row.finalidad,
    fechaFin: row.fecha_fin,
    bases_url: row.bases_url,
    fuente: row.fuente,
    sectorLabels: (row.sectores || []).map((s: any) => s.descripcion).filter(Boolean).slice(0, 3),
  }
}

/**
 * Mínimo de convocatorias propias de su sector para que una página
 * /ayudas/[ccaa]/[sector] se ofrezca a Google (sitemap e índice).
 *
 * Medido el 21-09-2026 sobre la web publicada: las 304 páginas de sector
 * compartían con las demás de su comunidad ~104 convocatorias sin sector y
 * solo tenían una mediana de 3 propias. Google las trataba como copias
 * ("Duplicada: el usuario no ha indicado ninguna versión canónica") y dejaba
 * sin indexar la mayoría. Por debajo de este umbral la página sigue
 * existiendo para quien llega a ella, pero con noindex.
 */
export const MIN_PROPIAS_PARA_INDEXAR = 5

/** ¿La convocatoria declara sectores? Sin ellos está abierta a cualquiera. */
function tieneSector(row: any): boolean {
  return Array.isArray(row.sectores) && row.sectores.length > 0
}

function matchesSector(row: any, sector: Sector): boolean {
  if (!tieneSector(row)) return true // sin sector específico = abierta a todos
  return declaraSector(row, sector)
}

/** La convocatoria nombra expresamente este sector (no vale "abierta a todos"). */
function declaraSector(row: any, sector: Sector): boolean {
  const sect = row.sectores || []
  for (const s of sect) {
    const code = (s.codigo || '').trim()
    if (/^\d/.test(code)) {
      const letter = sectionLetter(code.replace(/\D/g, '').slice(0, 2))
      if (letter && sector.letters.includes(letter)) return true
    } else if (sector.letters.includes(code.slice(0, 1).toUpperCase())) {
      return true
    }
  }
  return false
}

/** Todas las filas abiertas (estatales + de todas las CCAA) — para contar por CCAA en /ayudas. */
export async function fetchOpenGrantsSummary(): Promise<{ ccaa: string | null; nivel1: string | null }[]> {
  const sb = createPublicSupabase()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await todasLasFilas(() => sb
    .from('convocatorias_publicas')
    .select('ccaa,nivel1,fecha_fin,tipo_convocatoria')
    .or(`fecha_fin.is.null,fecha_fin.gte.${today}`))
  if (error) { console.error('[public-grants] summary', error.message); return [] }
  return (data || []).filter((r: any) => !esConcesionDirecta(r.tipo_convocatoria)).map((r: any) => ({ ccaa: r.ccaa, nivel1: r.nivel1 }))
}

/** Convocatorias abiertas (estatales + de esa CCAA), opcionalmente filtradas por sector. */
export async function fetchOpenGrantsForCcaa(ccaaName: string, sector?: Sector | null): Promise<PublicGrantCard[]> {
  let rows = await fetchOpenRowsForCcaa(ccaaName)
  if (sector) rows = rows.filter((r: any) => matchesSector(r, sector))
  return rows.map(toCard)
}

/**
 * Para las páginas de sector: solo las convocatorias que nombran ese sector,
 * y cuántas generales (sin sector) hay además en la comunidad.
 *
 * Las generales no se listan en cada página de sector a propósito: son las
 * mismas en las 16 de la comunidad, y listarlas es lo que convertía cada
 * página en una copia de las demás. Se cuentan y se enlazan a la página de la
 * comunidad, donde sí están todas.
 */
export async function fetchSectorGrantsForCcaa(
  ccaaName: string,
  sector: Sector,
): Promise<{ propias: PublicGrantCard[]; generales: number }> {
  const rows = await fetchOpenRowsForCcaa(ccaaName)
  return {
    propias: rows.filter((r: any) => declaraSector(r, sector)).map(toCard),
    generales: rows.filter((r: any) => !tieneSector(r)).length,
  }
}

/**
 * Cuántas convocatorias propias tiene cada página de sector, en una sola
 * consulta: `${ccaaSlug}/${sectorSlug}` → número. Lo usa el sitemap para no
 * ofrecer a Google páginas que no llegan al umbral.
 */
export async function fetchSectorCounts(
  ccaaNames: readonly string[],
  sectores: readonly Sector[],
  slugDe: (ccaa: string) => string,
): Promise<Map<string, number> | null> {
  const sb = createPublicSupabase()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await todasLasFilas(() => sb
    .from('convocatorias_publicas')
    .select('nivel1,ccaa,sectores,fecha_fin,tipo_convocatoria')
    .or(`fecha_fin.is.null,fecha_fin.gte.${today}`))
  // null y no un mapa vacío: si la consulta falla, el sitemap tiene que saber
  // que no sabe, y no concluir que ninguna página llega al umbral.
  if (error) { console.error('[public-grants] counts', error.message); return null }
  const abiertas = (data || []).filter((r: any) => isOpen(r.fecha_fin, today) && !esConcesionDirecta(r.tipo_convocatoria))
  const cuentas = new Map<string, number>()
  for (const ccaa of ccaaNames) {
    const deAqui = abiertas.filter((r: any) => r.nivel1 === 'ESTATAL' || r.ccaa === ccaa)
    for (const s of sectores) {
      cuentas.set(`${slugDe(ccaa)}/${s.slug}`, deAqui.filter((r: any) => declaraSector(r, s)).length)
    }
  }
  return cuentas
}

async function fetchOpenRowsForCcaa(ccaaName: string, { paraMatching = false } = {}): Promise<any[]> {
  const sb = createPublicSupabase()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await todasLasFilas(() => sb
    .from('convocatorias_publicas')
    .select(paraMatching ? `${SELECT_FIELDS},abierto,regiones,provincia,cnaes_objetivo` : SELECT_FIELDS)
    .or(`nivel1.eq.ESTATAL,ccaa.eq.${ccaaName}`)
    // El plazo se filtra AQUÍ, no solo abajo en JS. Ordenando por fecha_fin
    // ascendente, las primeras son las de plazo más antiguo —es decir, las ya
    // caducadas—, así que un `limit` sin este filtro gastaba el cupo entero en
    // convocatorias cerradas que el filtro de abajo tiraba después. Con el
    // catálogo pequeño no se notaba; al pasar a toda España, Cataluña (453
    // abiertas) mostraba 112.
    .or(`fecha_fin.is.null,fecha_fin.gte.${today}`))
  if (error) {
    console.error('[public-grants] ccaa', error.message)
    if (paraMatching) throw new Error(error.message)
    return []
  }
  return (data || [])
    .filter((r: any) => isOpen(r.fecha_fin, today) && !esConcesionDirecta(r.tipo_convocatoria))
    // Las que antes cierran, primero; sin plazo fijo, al final.
    .sort((a: any, b: any) => (a.fecha_fin || '9999').localeCompare(b.fecha_fin || '9999'))
}

// No nombrar sector no es estar abierta a todos: las del radar nunca lo traen, y
// entre ellas están la maquinaria agrícola de AgroBank o el Interreg
// agroalimentario, que se le ofrecían a una óptica (01/01/2027). La de difusión de
// la arquitectura, al revés: marca 15 sectores de la BDNS y es solo de cultura.
const DE_UN_SECTOR = /\b(agr[oi]|ganad|pesc|pesquer|acui|forestal|rural|vitivin|arquitect|cultur|cine|audiovisual|music|teatr|libr[oe]|editorial|deport|turis|hostel|industri|cientific|sanitari|educa|docen|artesan)/
const FINALIDAD_DE_UN_SECTOR = /^(cultura|educaci|agricultura|sanidad|cooperaci)/

function esGeneral(row: any): boolean {
  if (tieneSector(row) && row.sectores.length <= 8) return false
  // Sin plazo y con una edición pasada en el título («Premio Pyme del Año 2025»): casi seguro cerrada.
  const anios = (String(row.titulo).match(/\b20\d\d\b/g) || []).map(Number)
  if (!row.fecha_fin && anios.length && Math.max(...anios) < new Date().getFullYear()) return false
  return !FINALIDAD_DE_UN_SECTOR.test(strip(row.finalidad || '')) && !DE_UN_SECTOR.test(strip(`${row.titulo} ${row.organo || ''}`))
}

/**
 * Para /que-ayudas-puedo-pedir: las que encajan con un perfil mínimo, con el
 * mismo matching del panel, y aparte las abiertas a casi cualquier sector (el
 * matching las calla porque no nombran el suyo, pero pedirlas sí puede).
 * `null` si falla la consulta: no es lo mismo que «no hay ninguna».
 */
export async function fetchGrantsForPerfil(p: PerfilRapido, ccaa: string): Promise<{ encajan: PublicGrantCard[]; generales: PublicGrantCard[] } | null> {
  const org = { tipo_entidad: p.tipo, ccaa, provincia: p.provincia, cnae: p.cnae, cnaes: [p.cnae], keywords: p.negocio } as unknown as Organization
  const hoy = new Date().toISOString().slice(0, 10)
  let rows: any[]
  try { rows = await fetchOpenRowsForCcaa(ccaa, { paraMatching: true }) } catch { return null }
  const encajan: { row: any; score: number }[] = [], generales: any[] = []
  for (const row of rows) {
    const m = matchGrant(row as PublicGrantRow, org, hoy)
    if (m.match) encajan.push({ row, score: m.score })
    else if (esGeneral(row) && m.reasons.includes('Encaja con tu tipo de entidad')) generales.push(row)
  }
  return { encajan: encajan.sort((a, b) => b.score - a.score).map(x => toCard(x.row)), generales: generales.map(toCard) }
}

// ── Ficha pública de una convocatoria: /ayuda/<codigo> ──────────────────

/** Lo que pinta la ficha de una convocatoria. */
export interface PublicGrantDetail extends PublicGrantCard {
  tituloCompleto: string
  /** El núcleo del título (sin «Resolución de… por la que se convoca»), sin cortar. */
  tituloEntero: string
  nivel1: string | null
  ccaa: string | null
  beneficiarios: string[]
  fechaInicio: string | null
  sede_url: string | null
  abierta: boolean
  concesionDirecta: boolean
  /** ¿La pueden pedir empresas, pymes o autónomos? Ver `esParaEmpresas`. */
  paraEmpresas: boolean
  /** ¿Tiene texto propio suficiente para ofrecérsela a Google? */
  indexable: boolean
}

/** Ruta de la ficha. El código puede traer caracteres raros (las privadas son `priv-…`). */
export function grantPath(codigo: string): string {
  return `/ayuda/${encodeURIComponent(codigo)}`
}

/**
 * Mínimo de texto propio (resumen o finalidad) para indexar una ficha. Por
 * debajo, la página repetiría el título y el organismo y poco más: es justo la
 * página fina que un buscador castiga en un dominio joven. Sigue existiendo
 * para quien llega desde un listado, con noindex.
 */
const MIN_CARACTERES_PROPIOS = 80

function esIndexable(row: any, abierta: boolean): boolean {
  const texto = (row.resumen_periodista || row.finalidad || '').trim()
  return abierta && !esConcesionDirecta(row.tipo_convocatoria) && texto.length >= MIN_CARACTERES_PROPIOS
}

export async function fetchGrantByCode(codigo: string): Promise<PublicGrantDetail | null> {
  const sb = createPublicSupabase()
  const { data, error } = await sb
    .from('convocatorias_publicas')
    .select(`${SELECT_FIELDS},sede_url`)
    .eq('codigo_bdns', codigo)
    .maybeSingle()
  if (error) { console.error('[public-grants] ficha', error.message); return null }
  if (!data) return null
  const today = new Date().toISOString().slice(0, 10)
  const abierta = isOpen(data.fecha_fin, today)
  return {
    ...toCard(data),
    tituloCompleto: (data.titulo || '').replace(/\s+/g, ' ').trim(),
    tituloEntero: tituloCorto(data.titulo, Infinity),
    nivel1: data.nivel1,
    ccaa: data.ccaa,
    beneficiarios: (data.beneficiarios || []).filter(Boolean),
    fechaInicio: data.fecha_inicio,
    sede_url: data.sede_url,
    abierta,
    concesionDirecta: esConcesionDirecta(data.tipo_convocatoria),
    paraEmpresas: esParaEmpresas(data.beneficiarios),
    indexable: esIndexable(data, abierta),
  }
}

/** Códigos de las fichas que se ofrecen a Google en el sitemap. `null` si la consulta falla. */
export async function fetchIndexableGrantCodes(): Promise<{ codigo: string; desde: string | null }[] | null> {
  const sb = createPublicSupabase()
  const today = new Date().toISOString().slice(0, 10)
  const { data, error } = await todasLasFilas(() => sb
    .from('convocatorias_publicas')
    .select('codigo_bdns,tipo_convocatoria,fecha_fin,fecha_recepcion,finalidad,resumen_periodista')
    .or(`fecha_fin.is.null,fecha_fin.gte.${today}`))
  if (error) { console.error('[public-grants] codigos', error.message); return null }
  return (data || [])
    .filter((r: any) => esIndexable(r, isOpen(r.fecha_fin, today)))
    .map((r: any) => ({ codigo: r.codigo_bdns, desde: r.fecha_recepcion }))
}
