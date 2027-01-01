import { NextRequest, NextResponse } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase-server'

export const runtime = 'nodejs'

// Recoge el retorno de la confirmación de email / enlaces mágicos de Supabase.
// Soporta los dos flujos: PKCE (?code=...) y verificación por token (?token_hash=&type=).
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const token_hash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type') as EmailOtpType | null
  // Solo rutas de aquí: con una URL entera (o «//otro.com») el enlace de
  // confirmación serviría para mandar a la gente a otra web.
  // Se guarda la URL ya resuelta, no la ruta: «/.//otro.com» deja de ser de aquí
  // si se vuelve a resolver.
  let destino = new URL('/dashboard', url.origin)
  try {
    const u = new URL(url.searchParams.get('next') || '/dashboard', url.origin)
    if (u.origin === url.origin) destino = u
  } catch { /* se queda en el panel */ }

  const supabase = createServerSupabase()

  // Recién confirmado y sin perfil: directo a crearlo. En el panel vacío no hay
  // nada que ver, y sin perfil no se le puede sugerir ninguna ayuda.
  const entrar = async () => {
    if (destino.pathname === '/dashboard') {
      const { data, error } = await supabase.from('organizations').select('id').limit(1)
      if (!error && !data?.length) destino = new URL('/organizations', url.origin)
    }
    return NextResponse.redirect(destino)
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return entrar()
  } else if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) return entrar()
  }

  // Si algo falla, al login con aviso (la cuenta puede haber quedado verificada igualmente).
  return NextResponse.redirect(new URL('/auth?confirmado=0', url.origin))
}
