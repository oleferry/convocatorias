// Genera bot/matching.js a partir de lib/matching.ts.
//
// El bot corre en Railway con la carpeta bot/ como raíz: no ve lib/. Antes
// bot/matching.js era una copia a mano de lib/matching.ts, y cada cambio en el
// filtro había que repetirlo en los dos sitios (pasó en el #10 y en el #12). Si
// alguien se olvidaba, el bot mandaba por Telegram ayudas que la web ya
// descartaba. Ahora el fichero del bot sale de aquí y no se edita a mano.
//
//   npm run bot:matching          → lo regenera
//   npm run bot:matching -- --check → falla si no está al día (lo usa el build)
import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const destino = raiz + 'bot/matching.js'
const check = process.argv.includes('--check')

const r = await build({
  entryPoints: [raiz + 'lib/matching.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node18',
  treeShaking: true,
  write: false,
  legalComments: 'none',
  banner: { js: '// ⚠️ GENERADO desde lib/matching.ts con `npm run bot:matching`. NO EDITAR A MANO:\n// los cambios se hacen en lib/matching.ts y se regenera este fichero.' },
})
const codigo = r.outputFiles[0].text

if (check) {
  let actual = ''
  try { actual = readFileSync(destino, 'utf8') } catch {}
  if (actual !== codigo) {
    console.error('✗ bot/matching.js no está al día con lib/matching.ts. Ejecuta: npm run bot:matching')
    process.exit(1)
  }
  console.log('✓ bot/matching.js al día con lib/matching.ts')
} else {
  writeFileSync(destino, codigo)
  console.log(`bot/matching.js regenerado (${(codigo.length / 1024).toFixed(0)} KB)`)
}
