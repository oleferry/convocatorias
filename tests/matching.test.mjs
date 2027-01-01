// Pruebas del matching con convocatorias reales de la BDNS (tests/fixtures/bdns.json,
// datos públicos descargados el 15/12/2026). Cada caso viene de un falso positivo
// o un falso negativo que llegó a pasar de verdad: si una de estas falla, alguien
// ha vuelto a abrir una puerta que ya se cerró.
//
//   npm test
//
// Se prueba bot/matching.js, que se genera desde lib/matching.ts: el script de
// test comprueba antes que está al día, así que lo probado aquí es lo mismo que
// usan la web y el bot.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { matchGrant, tituloCorto } = require('../bot/matching.js')
const BDNS = require('./fixtures/bdns.json')

const HOY = '2026-12-15'
const conv = (codigo) => {
  const c = BDNS.find((g) => g.codigo_bdns === codigo)
  if (!c) throw new Error(`Falta ${codigo} en tests/fixtures/bdns.json`)
  return c
}
const encaja = (codigo, org) => matchGrant(conv(codigo), org, HOY).match

// Ayudas del ICAA: largometrajes (59), distribución (59, 59.1).
const CINE = ['944671', '945164', '899822', '941955']

const CYL = { tipo_entidad: 'pyme', ccaa: 'Castilla y León', provincia: 'Valladolid', municipio: 'Valladolid' }

test('una óptica con CNAE/IAE no recibe ayudas de cine', () => {
  // Gafasvan, 01/12/2026: le llegaban las de largometrajes por "producción" + "sonido".
  const optica = { ...CYL, cnae: '4778', iae: '659.3', keywords: 'óptica, gafas, audiología, audífonos', actividad: 'Óptica y audiología: graduación, lentes, audífonos y sonido' }
  for (const c of CINE) assert.equal(encaja(c, optica), false, `la óptica recibe ${c}`)
})

test('una óptica sin CNAE ni IAE no recibe ayudas de cine por palabras genéricas', () => {
  // Gafasvan, 15/12/2026: "producción propia… y distribución" casaba con la distribución de películas.
  const optica = { ...CYL, keywords: 'óptica, gafas', actividad: 'Óptica. Producción propia de lentes en taller y distribución de monturas.' }
  for (const c of CINE) assert.equal(encaja(c, optica), false, `la óptica sin sector recibe ${c}`)
})

test('una productora de cine sí recibe las del ICAA, con o sin CNAE', () => {
  const conCnae = { tipo_entidad: 'pyme', ccaa: 'Madrid', provincia: 'Madrid', cnae: '5911', keywords: 'cine, largometrajes' }
  const sinCnae = { tipo_entidad: 'pyme', ccaa: 'Madrid', provincia: 'Madrid', keywords: 'cine, largometrajes, documentales, producción audiovisual' }
  assert.equal(encaja('944671', conCnae), true)
  assert.equal(encaja('945164', conCnae), true)
  assert.equal(encaja('944671', sinCnae), true, 'la productora sin CNAE pierde la de largometrajes')
})

test('software y cine no se mezclan por compartir la letra J', () => {
  // 59 (cine) y 62 (programación) son las dos sección J del CNAE.
  const conCnae = { tipo_entidad: 'pyme', ccaa: 'Valencia', provincia: 'Valencia', cnae: '6201', keywords: 'software, ciberseguridad' }
  const soloIae = { tipo_entidad: 'autonomo', ccaa: 'Valencia', provincia: 'Valencia', iae: 'P763', keywords: 'software, ciberseguridad' }
  for (const c of CINE) {
    assert.equal(encaja(c, conCnae), false, `software (CNAE 62) recibe ${c}`)
    assert.equal(encaja(c, soloIae), false, `programador (IAE P763) recibe ${c}`)
  }
})

test('la concesión directa no se sugiere nunca', () => {
  const cualquiera = { ...CYL, keywords: 'cuidados, igualdad, redes, mujeres, asociación' }
  assert.equal(encaja('946012', cualquiera), false)
  assert.equal(encaja('946012', { ...cualquiera, tipo_entidad: 'asociacion' }), false)
})

test('un arquitecto sigue recibiendo la de vivienda', () => {
  const arq = { tipo_entidad: 'autonomo', ccaa: 'Madrid', provincia: 'Madrid', cnae: '7111', iae: 'P411A', keywords: 'arquitectura, rehabilitación, vivienda, urbanismo' }
  assert.equal(encaja('944854', arq), true)
})

test('la I+D (división 72) no acota por sector', () => {
  // INNTERCONECTA (CDTI) lleva sector 72 pero la puede pedir una empresa de cualquier sector.
  const c = conv('941239')
  const conPalabras = { ...CYL, cnae: '1071', keywords: 'innterconecta, feder, pan' }
  assert.equal(matchGrant(c, conPalabras, '2026-12-01').match, true, 'el sector 72 está descartando a una panadería')
})

test('cooperativas: las ayudas a cooperativas son para cooperativas, en los dos sentidos', () => {
  // Caso sintético con la forma real de la BDNS: la restricción va en el título,
  // y el beneficiario dice "PYME…" (una cooperativa es una pyme).
  const c = {
    codigo_bdns: 'test-coop', titulo: 'Subvenciones a cooperativas y sociedades laborales para la incorporación de socios trabajadores',
    tipo_convocatoria: 'Concurrencia competitiva - canónica', nivel1: 'AUTONOMICA', ccaa: 'Castilla y León',
    finalidad: 'Empleo', beneficiarios: ['PYME Y PERSONAS FÍSICAS QUE DESARROLLAN ACTIVIDAD ECONÓMICA'],
    sectores: [{ codigo: '01', descripcion: 'Agricultura' }], regiones: ['ES41 - CASTILLA Y LEON'], fecha_fin: '2027-03-31', fuente: 'bdns',
  }
  const agro = { ccaa: 'Castilla y León', provincia: 'Palencia', cnae: '0111', keywords: 'cereal' }
  assert.equal(matchGrant(c, { ...agro, tipo_entidad: 'cooperativa' }, HOY).match, true, 'la cooperativa no recibe la de cooperativas')
  assert.equal(matchGrant(c, { ...agro, tipo_entidad: 'pyme' }, HOY).match, false, 'una S.L. recibe la de cooperativas')
})

test('el título corto quita el boilerplate del BOE', () => {
  assert.match(tituloCorto(conv('944671').titulo), /^Ayudas selectivas para la producción de largometrajes/)
})

test('una europea con el plazo pasado no se sugiere; una del radar sin plazo, sí', () => {
  // Las filas europeas traen fecha_fin y se quedan en el catálogo al cerrar: hasta el
  // 01/01/2027 cualquier fila del radar se daba por abierta, también las caducadas.
  const optica = { ...CYL, cnae: '4778', keywords: 'óptica, gafas, audiología' }
  const eu = { codigo_bdns: 'eu-x', titulo: 'Gafas, óptica y audiología', finalidad: 'audiología', organo: 'Horizon', nivel1: 'ESTATAL', ccaa: null, tipo_convocatoria: 'Convocatoria europea', sectores: [], beneficiarios: [], regiones: [], fuente: 'europea', abierto: true }
  assert.equal(matchGrant({ ...eu, fecha_fin: '2026-12-14' }, optica, HOY).match, false)
  assert.equal(matchGrant({ ...eu, fecha_fin: '2026-12-15' }, optica, HOY).match, true)
  assert.equal(matchGrant({ ...eu, fecha_fin: null }, optica, HOY).match, true)
})
