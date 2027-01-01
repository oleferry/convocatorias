// El perfil mínimo de quien prueba sin cuenta: a qué se dedica, dónde está y
// qué es. Viaja en la URL de /que-ayudas-puedo-pedir, de ahí al enlace de
// registro, y con el alta se guarda en los metadatos de la cuenta, para que el
// formulario de perfil salga relleno aunque confirme el correo en otro aparato.
import type { TipoEntidad } from './types'

export interface PerfilRapido { cnae: string; negocio: string; provincia: string; tipo: TipoEntidad }

const TIPOS: TipoEntidad[] = ['pyme', 'autonomo', 'gran_empresa', 'asociacion', 'fundacion', 'cooperativa', 'otro']

/** Lee el perfil de donde venga (URL o metadatos) sin fiarse de lo que trae. */
export function leerPerfil(get: (clave: string) => unknown): PerfilRapido | null {
  const txt = (k: string, n: number) => { const v = get(k); return typeof v === 'string' ? v.trim().slice(0, n) : '' }
  const cnae = txt('cnae', 4), provincia = txt('provincia', 60), tipo = txt('tipo', 20) as TipoEntidad
  if (!/^\d{4}$/.test(cnae) || !provincia) return null
  return { cnae, provincia, negocio: txt('negocio', 60), tipo: TIPOS.includes(tipo) ? tipo : 'pyme' }
}

export function perfilAQuery(p: PerfilRapido): string {
  return new URLSearchParams({ cnae: p.cnae, negocio: p.negocio, provincia: p.provincia, tipo: p.tipo }).toString()
}
