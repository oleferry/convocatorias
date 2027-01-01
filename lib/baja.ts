// Baja del resumen semanal desde el propio correo, sin iniciar sesión.
//
// El enlace va firmado (HMAC con la service_role, como el de tramitar) para que
// nadie pueda dar de baja a otra persona cambiando el identificador.
import crypto from 'crypto'
import { APP_URL } from './site'

const firma = (userId: string) =>
  crypto.createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY || '').update(`baja:${userId}`).digest('hex').slice(0, 32)

export function bajaUrl(userId: string): string {
  return `${APP_URL}/api/baja?${new URLSearchParams({ u: userId, s: firma(userId) })}`
}

export function verifyBaja(userId: string, s: string): boolean {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !userId || !s) return false
  const a = Buffer.from(firma(userId)), b = Buffer.from(s)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

/** Cabeceras para que Gmail y compañía enseñen su propio botón de «Cancelar suscripción». */
export function cabecerasBaja(userId: string): Record<string, string> {
  return { 'List-Unsubscribe': `<${bajaUrl(userId)}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }
}

export function pieBaja(userId: string): string {
  return `<p style="font-size:12px;color:#767C73;line-height:1.6;margin:26px 0 0;border-top:1px solid #E2E4DC;padding-top:14px">
    Te escribo porque tienes cuenta en DamePerrasPerro. <a href="${bajaUrl(userId).replace(/&/g, '&amp;')}" style="color:#767C73">No quiero recibir más correos</a>.
  </p>`
}
