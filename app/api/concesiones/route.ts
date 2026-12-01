import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'
import { concesionesPorNif, concesionToGrant, normalizarNif, formatoEuro } from '@/lib/concesiones'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const maxDuration = 60

// POST /api/concesiones  { orgId, nif? }
// Trae de la BDNS las ayudas concedidas al NIF del cliente y las apunta en su
// expediente como "concedida". Si se manda `nif`, se guarda antes en el perfil.
//
// No duplica: cada concesión lleva su id de la BDNS (bdns_concesion_id) y se
// salta si ya está. Si el cliente ya tenía esa convocatoria apuntada a mano
// (presentada, en proceso…) sin concesión enlazada, se actualiza esa fila a
// concedida en vez de crear otra: es la misma solicitud, que se ha resuelto.
export async function POST(req: NextRequest) {
  const sb = createServerSupabase()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const b = await req.json().catch(() => ({}))
  const orgId = String(b.orgId || '')
  if (!orgId) return NextResponse.json({ error: 'Falta el cliente' }, { status: 400 })

  const { data: org } = await sb.from('organizations').select('id, nif').eq('id', orgId).eq('user_id', user.id).single()
  if (!org) return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })

  let nif = normalizarNif(org.nif)
  if (b.nif != null) {
    nif = normalizarNif(b.nif)
    if (!nif) return NextResponse.json({ error: 'Ese NIF no parece válido (8 cifras y letra, o letra y 7 cifras y control).' }, { status: 400 })
    const { error } = await sb.from('organizations').update({ nif }).eq('id', orgId).eq('user_id', user.id)
    if (error) return NextResponse.json({ error: 'No se pudo guardar el NIF: ' + error.message }, { status: 500 })
  }
  if (!nif) return NextResponse.json({ error: 'Este cliente no tiene NIF. Añádelo para traer sus concesiones.' }, { status: 400 })

  let concesiones
  try {
    concesiones = await concesionesPorNif(nif)
  } catch (e: any) {
    return NextResponse.json({ error: 'La BDNS no responde ahora mismo. Prueba en un rato.' }, { status: 502 })
  }

  const { data: existentes } = await sb.from('grants')
    .select('id, codigo_bdns, bdns_concesion_id, status')
    .eq('user_id', user.id).eq('org_id', orgId)
  const yaEnlazadas = new Set((existentes || []).map(g => g.bdns_concesion_id).filter(Boolean))
  // Filas a mano de la misma convocatoria, aún sin concesión enlazada.
  const aMano = new Map<string, string>()
  for (const g of existentes || []) {
    if (g.codigo_bdns && !g.bdns_concesion_id && !aMano.has(g.codigo_bdns)) aMano.set(g.codigo_bdns, g.id)
  }

  let nuevas = 0, actualizadas = 0, total = 0
  const errores: string[] = []
  for (const c of concesiones) {
    total += c.importe ?? c.ayudaEquivalente ?? 0
    if (yaEnlazadas.has(String(c.id))) continue
    const fila = concesionToGrant(c, user.id, orgId)
    const previa = c.numeroConvocatoria ? aMano.get(c.numeroConvocatoria) : undefined
    if (previa) {
      const { error } = await sb.from('grants').update({
        status: fila.status, resultado_importe: fila.resultado_importe, resultado_fecha: fila.resultado_fecha,
        resultado_notas: fila.resultado_notas, bdns_concesion_id: fila.bdns_concesion_id,
      }).eq('id', previa)
      if (error) errores.push(error.message); else { actualizadas++; aMano.delete(c.numeroConvocatoria!) }
    } else {
      const { error } = await sb.from('grants').insert(fila)
      if (error) errores.push(error.message); else nuevas++
    }
  }

  if (errores.length && nuevas + actualizadas === 0) {
    return NextResponse.json({ error: 'No se pudieron guardar las concesiones: ' + errores[0] }, { status: 500 })
  }
  return NextResponse.json({
    ok: true, nif, encontradas: concesiones.length, nuevas, actualizadas,
    total: formatoEuro(total), errores: errores.length,
  })
}
