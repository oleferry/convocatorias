import { NextRequest, NextResponse } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase-server'
import { verifyBaja } from '@/lib/baja'
import { EMAIL_CONTACTO } from '@/lib/legal'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// /api/baja?u=&s= → dejar de recibir el resumen por correo.
//
// El GET solo pregunta; quien da de baja es el POST. Los antivirus de correo
// abren todos los enlaces de un mensaje, y con un GET que actuase darían de baja
// a gente que no ha pulsado nada. El POST es también el que usa el botón de
// «Cancelar suscripción» de Gmail (List-Unsubscribe-Post).
function pagina(titulo: string, cuerpo: string, status = 200) {
  return new NextResponse(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${titulo}</title></head>
<body style="margin:0;background:#12312A;color:#F1EFE6;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif">
<div style="max-width:460px;margin:0 auto;padding:72px 24px;text-align:center"><div style="font-size:42px">🐾</div>
<h1 style="font-size:24px;margin:12px 0">${titulo}</h1>${cuerpo}
<p style="margin-top:32px"><a href="/" style="color:#C99A3D">Ir a DamePerrasPerro</a></p></div></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
const boton = (texto: string, campos = '') => `<form method="post" style="margin-top:22px">${campos}<button style="padding:13px 24px;border:0;border-radius:9px;background:#C99A3D;color:#1A1305;font-size:16px;font-weight:800;cursor:pointer">${texto}</button></form>`
const p = (t: string) => `<p style="line-height:1.6;color:#C9C6B8">${t}</p>`
const noVale = () => pagina('Este enlace no vale', p(`Puede estar cortado. Escríbenos a ${EMAIL_CONTACTO} y te damos de baja.`), 400)

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  if (!verifyBaja(q.get('u') || '', q.get('s') || '')) return noVale()
  return pagina('¿Dejo de escribirte?', p('No te mandaré más el resumen semanal de ayudas por correo. Tu cuenta y lo que has guardado se quedan como están.') + boton('Sí, no me escribas más'))
}

export async function POST(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const u = q.get('u') || ''
  if (!verifyBaja(u, q.get('s') || '')) return noVale()
  const volver = (await req.formData().catch(() => null))?.get('volver') === '1'
  const { error } = await createAdminSupabase().from('users')
    .update({ correo_baja_at: volver ? null : new Date().toISOString() }).eq('id', u)
  if (error) {
    console.error('[baja]', error.message)
    return pagina('No he podido apuntarlo', p(`Escríbenos a ${EMAIL_CONTACTO} y te damos de baja a mano.`), 500)
  }
  return volver
    ? pagina('De vuelta al rastro', p('Te vuelvo a mandar el resumen los lunes.'))
    : pagina('Hecho, no te escribo más', p('¿Le has dado sin querer?') + boton('Volver a recibirlo', '<input type="hidden" name="volver" value="1">'))
}
