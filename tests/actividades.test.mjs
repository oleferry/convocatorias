// El buscador de actividad tiene que entender cómo llama la gente a su negocio.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'

const raiz = new URL('..', import.meta.url)
const r = await build({ entryPoints: [new URL('lib/actividades.ts', raiz).pathname], bundle: true, write: false, format: 'esm' })
const { buscarActividad, NEGOCIOS } = await import('data:text/javascript,' + encodeURIComponent(r.outputFiles[0].text))
const CNAE = JSON.parse(readFileSync(new URL('public/data/cnae.json', raiz)))
const primero = (q) => buscarActividad(CNAE, q)[0]

test('todos los códigos de la lista existen en el catálogo CNAE', () => {
  const existen = new Set(CNAE.map(x => x.c))
  assert.deepEqual(NEGOCIOS.filter(([, c]) => !existen.has(c)), [])
})

test('encuentra a la primera los negocios corrientes, con y sin tilde', () => {
  const casos = { 'óptica': '4778', 'optica': '4778', 'panaderia': '1071', 'Panadería': '1071', 'bar': '5630', 'gestoria': '6920',
    'peluqueria': '9602', 'peluquerías': '9602', 'fontanero': '4322', 'dentista': '8623', 'taller': '4520', 'abogados': '6910', 'farmacia': '4773',
    'tienda de ropa': '4771', 'hotel': '5510', 'academia': '8559', 'transportista': '4941', 'albañil': '4339', 'electricista': '4321', 'autonomo taxi': undefined }
  for (const [q, c] of Object.entries(casos)) assert.equal(primero(q)?.c, c, q)
})

test('sigue buscando por código y por la descripción oficial', () => {
  assert.equal(primero('4778').c, '4778')
  assert.ok(buscarActividad(CNAE, 'fabricación de cemento').some(x => x.c === '2351'))
  assert.deepEqual(buscarActividad(CNAE, 'x'), [])
  assert.deepEqual(buscarActividad(CNAE, 'de la'), [])
})
