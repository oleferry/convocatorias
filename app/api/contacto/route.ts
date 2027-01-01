import { NextRequest, NextResponse } from 'next/server'
import { adminEmails } from '@/lib/admin'
import { CAMPO_TRAMPA } from '@/lib/campo-trampa'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const FROM = process.env.DIGEST_FROM || 'DamePerrasPerro <onboarding@resend.dev>'

function esc(s: any) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }

// POST /api/contacto → formulario público de la landing (gestorías/asesorías
// interesadas en recibir leads). No requiere sesión.
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}))
  const recorta = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)
  // Campo trampa relleno: es un bot. Se le dice que sí y no se manda nada.
  if (recorta(b[CAMPO_TRAMPA], 200)) return NextResponse.json({ ok: true })
  const nombre = recorta(b.nombre, 160)
  const email = recorta(b.email, 160)
  const mensaje = recorta(b.mensaje, 2000)
  if (!nombre || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Revisa el nombre y el email.' }, { status: 400 })
  }

  const key = process.env.RESEND_API_KEY
  const to = process.env.LEADS_NOTIFY_EMAIL || adminEmails()[0]
  // Este correo es el ÚNICO rastro del contacto (no se guarda en ninguna tabla):
  // si no sale, hay que decirlo para que escriba por otro lado, no dar las gracias.
  let enviado = false
  if (key && to) {
    const html = `
    <div style="font-family:Barlow,Arial,sans-serif;max-width:560px;margin:0 auto">
      <h2 style="color:#1A1A18">🤝 Nuevo contacto de gestoría — landing</h2>
      <div style="background:#F0F1EC;border-radius:10px;padding:16px">
        <div>👤 <b>${esc(nombre)}</b></div>
        <div>✉️ ${esc(email)}</div>
        <div>📞 ${esc(recorta(b.telefono, 40) || '—')}</div>
        <div>📍 ${esc(recorta(b.zona, 160) || '—')}</div>
        ${mensaje ? `<div style="margin-top:8px">💬 ${esc(mensaje)}</div>` : ''}
      </div>
    </div>`
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: FROM, to, subject: `🤝 Contacto gestoría: ${nombre}`.slice(0, 90), html }),
      })
      enviado = r.ok
      if (!r.ok) console.error('[contacto] Resend', r.status)
    } catch (e: any) { console.error('[contacto]', e?.message) }
  }
  if (!enviado) return NextResponse.json({ error: 'No se ha podido enviar. Escríbenos a perro@dameperrasperro.es.' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
