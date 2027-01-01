import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'
import { matchGrant, strip, tituloCorto, type PublicGrantRow } from '@/lib/matching'
import type { Organization } from '@/lib/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'

// GET /api/suggestions?orgId=...  → convocatorias públicas (BDNS) que encajan
// con el perfil activo y que el usuario aún no tiene guardadas.
export async function GET(req: NextRequest) {
  const supabase = createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const orgId = req.nextUrl.searchParams.get('orgId')
  if (!orgId) return NextResponse.json({ error: 'Falta orgId' }, { status: 400 })

  const { data: org } = await supabase
    .from('organizations').select('*').eq('id', orgId).eq('user_id', user.id).single()
  if (!org) return NextResponse.json({ error: 'Perfil no encontrado' }, { status: 404 })

  const today = new Date().toISOString().slice(0, 10)
  const ccaa = (org as Organization).ccaa

  // 1) BDNS: abiertas, con plazo futuro, estatales o de la CCAA del perfil.
  // 2) Radar (privadas/europeas): siempre, sin exigir plazo.
  // Ojo con el límite: ordena por plazo y corta ANTES de pasar por el matching.
  // Con 300-400 se quedaban fuera justo las más nuevas (las de plazo más largo)
  // en las comunidades con más catálogo (Cataluña: ~350 abiertas con las estatales).
  const [bdns, radar] = await Promise.all([
    supabase.from('convocatorias_publicas').select('*')
      .not('fecha_fin', 'is', null).gte('fecha_fin', today)
      .or(`nivel1.eq.ESTATAL,ccaa.eq.${ccaa}`)
      .order('fecha_fin', { ascending: true }).limit(1000),
    supabase.from('convocatorias_publicas').select('*')
      .neq('fuente', 'bdns').limit(1000),
  ])
  if (bdns.error) return NextResponse.json({ error: bdns.error.message, suggestions: [] }, { status: 500 })
  // Las del radar van con nivel1 ESTATAL, así que las que tienen plazo salen en
  // las dos consultas: por código, una sola vez.
  const candidates = [...new Map([...(bdns.data || []), ...(radar.data || [])].map((c: any) => [c.codigo_bdns, c])).values()]

  // Lo que este cliente ya tiene en su expediente. Las presentadas, concedidas
  // y denegadas desaparecen del buscador: ya están pedidas y no hay nada que
  // hacer con ellas. Las guardadas (pendiente, en proceso…) siguen saliendo,
  // marcadas, para no perder de vista que ya están en la lista. Se mira por
  // cliente, no por usuario: una gestoría lleva varios, y que uno la haya
  // presentado no quita que a otro le interese.
  //
  // Se compara por código BDNS y, para lo apuntado a mano sin código, por el
  // título corto (es como se guarda al importar del catálogo).
  const { data: propias } = await supabase
    .from('grants').select('codigo_bdns, titulo, status').eq('user_id', user.id).eq('org_id', orgId)
  const CERRADAS = new Set(['presentada', 'resuelta_positiva', 'resuelta_negativa'])
  const norm = (t?: string | null) => strip(t || '').replace(/[^a-z0-9]+/g, ' ').trim()
  const ocultarCod = new Set<string>(), ocultarTit = new Set<string>()
  const estadoCod = new Map<string, string>(), estadoTit = new Map<string, string>()
  for (const g of (propias || []) as { codigo_bdns: string | null; titulo: string; status: string }[]) {
    const cerrada = CERRADAS.has(g.status)
    if (g.codigo_bdns) { if (cerrada) ocultarCod.add(g.codigo_bdns); else estadoCod.set(g.codigo_bdns, g.status) }
    else if (g.titulo) { if (cerrada) ocultarTit.add(norm(g.titulo)); else estadoTit.set(norm(g.titulo), g.status) }
  }

  const suggestions = []
  for (const c of (candidates || []) as PublicGrantRow[]) {
    const tit = norm(tituloCorto(c.titulo))
    if (ocultarCod.has(c.codigo_bdns) || ocultarTit.has(tit)) continue
    const m = matchGrant(c, org as Organization, today)
    if (m.match) suggestions.push({
      ...c, matchScore: m.score, matchReason: m.reasons.join(' · '), tier: m.tier,
      // Estado en el expediente si ya la tiene guardada (pendiente, descartada…).
      estadoPropio: estadoCod.get(c.codigo_bdns) || estadoTit.get(tit) || null,
    })
  }
  // Por score y luego por plazo (todas las que llegan aquí ya son de su sector).
  suggestions.sort((a, b) => b.matchScore - a.matchScore || (a.fecha_fin || '').localeCompare(b.fecha_fin || ''))

  // Sin recorte: los filtros del buscador trabajan sobre la lista entera, y
  // cortar aquí a 60 dejaba fuera justo lo que el usuario buscaba al filtrar.
  return NextResponse.json({ suggestions })
}
