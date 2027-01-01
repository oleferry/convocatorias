// ================================================================
//  Buscador de actividad: de cómo lo dice la gente al CNAE
//
//  El selector buscaba el texto literal dentro de la descripción oficial del
//  CNAE, y el CNAE no habla como nadie: «gestoría», «dentista», «taller»,
//  «abogado», «farmacia» o «fontanero» no daban ningún resultado; «panaderia»
//  sin tilde, tampoco; y «óptica» ofrecía fabricar instrumentos ópticos y
//  cables de fibra. Sin CNAE no hay matching por sector, y era justo el paso
//  del registro donde se quedaba la mayoría (medido el 05/10/2026: de 11 que
//  confirmaban el correo, 6 creaban perfil).
//
//  Los códigos son CNAE-2009, los de public/data/cnae.json. Una prueba
//  (tests/actividades.test.mjs) comprueba que todos existen.
// ================================================================

export interface ItemCatalogo { c: string; d: string }
export interface ResultadoActividad extends ItemCatalogo {
  /** Cómo lo llama la gente, si se ha encontrado por ahí («Óptica»). */
  nombre?: string
}

/** Nombre corriente → código. El nombre se guarda luego como palabra clave. */
export const NEGOCIOS: [nombre: string, codigo: string, tambien?: string][] = [
  // Comercio
  ['Óptica', '4778', 'optico gafas'], ['Farmacia', '4773'], ['Ortopedia', '4774', 'audifonos centro auditivo'],
  ['Tienda de ropa', '4771', 'moda boutique'], ['Zapatería', '4772'], ['Ferretería', '4752'], ['Tienda de muebles', '4759', 'decoracion'],
  ['Electrodomésticos', '4754'], ['Frutería', '4721', 'verduras'], ['Carnicería', '4722', 'charcuteria'], ['Pescadería', '4723'],
  ['Supermercado', '4711', 'tienda de alimentacion ultramarinos'], ['Estanco', '4726'], ['Vinoteca', '4725', 'bodega tienda de vinos'],
  ['Librería', '4761'], ['Papelería', '4762', 'kiosco prensa'], ['Floristería', '4776'], ['Tienda de mascotas', '4776'], ['Juguetería', '4765'],
  ['Joyería', '4777', 'relojeria'], ['Perfumería', '4775', 'cosmetica'], ['Tienda de deportes', '4764', 'bicicletas'], ['Bazar', '4719'],
  ['Tienda online', '4791', 'ecommerce venta por internet'], ['Tienda de informática', '4741'], ['Tienda de telefonía', '4742', 'moviles'], ['Gasolinera', '4730'],
  // Alimentación y hostelería
  ['Panadería', '1071', 'obrador pan'], ['Pastelería', '1071', 'confiteria reposteria'], ['Despacho de pan', '4724', 'panaderia tienda'],
  ['Bar', '5630', 'cafeteria pub copas taberna'], ['Cafetería', '5630'], ['Restaurante', '5610', 'pizzeria asador comida para llevar hamburgueseria'],
  ['Catering', '5621'], ['Hotel', '5510', 'hostal pension'], ['Casa rural', '5520', 'alojamiento turistico apartamentos turisticos'], ['Camping', '5530', 'autocaravanas'],
  ['Bodega de vino', '1102', 'elaboracion de vino'], ['Cervecera artesana', '1105', 'cerveza'], ['Quesería', '1054', 'queso lacteos'],
  ['Almazara', '1043', 'aceite de oliva'], ['Conservas vegetales', '1039'], ['Embutidos', '1013', 'productos carnicos'], ['Harinera', '1061', 'harinas'],
  // Salud, belleza y cuidados
  ['Clínica dental', '8623', 'dentista odontologo'], ['Médico', '8621', 'medicina general consulta medica'], ['Clínica médica', '8622', 'especialista'],
  ['Fisioterapia', '8690', 'fisioterapeuta'], ['Psicología', '8690', 'psicologo'], ['Podología', '8690', 'podologo'], ['Logopedia', '8690', 'logopeda'],
  ['Veterinaria', '7500', 'veterinario clinica veterinaria'], ['Residencia de mayores', '8731', 'geriatrico ancianos'], ['Ayuda a domicilio', '8811', 'cuidado de mayores'],
  ['Peluquería', '9602', 'barberia peluquero'], ['Centro de estética', '9602', 'belleza uñas'], ['Gimnasio', '9313', 'crossfit entrenador'],
  ['Lavandería', '9601', 'tintoreria'], ['Funeraria', '9603', 'tanatorio'],
  // Oficios, construcción y automoción
  ['Taller mecánico', '4520', 'taller de coches mecanico chapa y pintura'], ['Concesionario', '4511', 'compraventa de coches'], ['Taller de motos', '4540', 'motos'],
  ['Recambios', '4532', 'repuestos'], ['Fontanería', '4322', 'fontanero calefaccion climatizacion aire acondicionado'], ['Electricista', '4321', 'instalaciones electricas'],
  ['Placas solares', '4321', 'instalador fotovoltaica'], ['Reformas', '4339', 'albañil albañileria'], ['Constructora', '4121', 'construccion obras'],
  ['Pintor', '4334', 'pintura cristaleria'], ['Carpintería', '4332', 'carpintero'], ['Carpintería metálica', '2512', 'cerrajeria aluminio herreria'],
  ['Alicatador', '4333', 'solados azulejos'], ['Excavaciones', '4312', 'movimiento de tierras'], ['Cubiertas y tejados', '4391', 'tejador'],
  ['Mecanizado', '2562', 'torno soldadura'], ['Fabricación de muebles', '3109', 'ebanista'], ['Imprenta', '1812', 'artes graficas'],
  // Servicios profesionales
  ['Gestoría', '6920', 'gestor asesoria fiscal contable laboral asesor'], ['Abogado', '6910', 'bufete despacho de abogados procurador notaria'],
  ['Consultoría', '7022', 'consultor'], ['Arquitecto', '7111', 'estudio de arquitectura aparejador'], ['Ingeniería', '7112', 'ingeniero'],
  ['Agencia de publicidad', '7311', 'marketing redes sociales comunicacion'], ['Diseño', '7410', 'diseñador grafico interiorismo'], ['Fotógrafo', '7420', 'fotografia'],
  ['Traductor', '7430', 'interprete traduccion'], ['Inmobiliaria', '6831', 'agencia inmobiliaria'], ['Administrador de fincas', '6832'],
  ['Correduría de seguros', '6622', 'agente de seguros'], ['Agencia de viajes', '7911'], ['Empresa de limpieza', '8121', 'limpiezas'], ['Jardinería', '8130', 'jardinero paisajismo'],
  ['Organización de eventos', '8230', 'eventos bodas congresos'], ['Seguridad', '8010', 'vigilancia'],
  // Tecnología y cultura
  ['Desarrollo de software', '6201', 'programador informatica aplicaciones paginas web startup'], ['Consultoría informática', '6202', 'soporte informatico sistemas'],
  ['Reparación de ordenadores', '9511', 'servicio tecnico informatico'], ['Reparación de móviles', '9512'], ['Productora audiovisual', '5915', 'cine video'],
  ['Editorial', '5811', 'libros'], ['Periódico digital', '5813', 'prensa periodista'], ['Artista', '9003', 'pintor escultor escritor artesano'], ['Compañía de teatro', '9001', 'musico grupo de musica'],
  ['Ocio infantil', '9329', 'parque infantil'], ['Museo', '9102'],
  // Enseñanza
  ['Academia', '8559', 'clases formacion idiomas'], ['Autoescuela', '8553'], ['Escuela infantil', '8510', 'guarderia'], ['Escuela de música', '8552', 'danza'],
  // Transporte
  ['Transportista', '4941', 'transporte de mercancias camionero camion'], ['Taxi', '4932', 'vtc'], ['Mudanzas', '4942'], ['Mensajería', '5320', 'paqueteria reparto'], ['Autobuses', '4939', 'autocares'],
  // Campo
  ['Agricultor de cereal', '0111', 'agricultura cereales legumbres'], ['Hortalizas', '0113', 'huerta invernadero patata'], ['Viñedo', '0121', 'viticultor uva'], ['Olivar', '0126', 'aceituna olivo'],
  ['Ganadero de vacuno', '0142', 'ganaderia vacas'], ['Vacuno de leche', '0141', 'lechero'], ['Ganadero de ovino', '0145', 'ovejas cabras pastor'], ['Ganadero de porcino', '0146', 'cerdos granja'],
  ['Avicultor', '0147', 'gallinas pollos huevos'], ['Apicultor', '0149', 'miel abejas colmenas'], ['Explotación agrícola y ganadera', '0150', 'mixta'], ['Servicios agrícolas', '0161', 'cosechadora'],
  ['Servicios forestales', '0240', 'bosque montes'], ['Asociación', '9499', 'ong entidad sin animo de lucro'], ['Club deportivo', '9312'],
]

export function normaliza(s: string): string {
  return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
}

// «peluquerías» / «abogados» → misma raíz que el singular.
const raiz = (w: string) => w.length > 4 ? w.replace(/(es|s)$/, '') : w
const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'y', 'o', 'para', 'en', 'mi', 'al', 'por'])
const palabras = (s: string) => normaliza(s).split(/[^a-z0-9ñ]+/).filter(w => w && !VACIAS.has(w)).map(raiz)

/** ¿Cada palabra buscada es el principio de alguna del texto? */
function casa(buscadas: string[], texto: string[]): boolean {
  return buscadas.every(b => texto.some(t => t.startsWith(b)))
}

/**
 * Busca por código, por cómo lo llama la gente y por la descripción oficial, en
 * ese orden. Sin tildes, sin plurales y sin exigir el orden de las palabras.
 */
export function buscarActividad(todos: ItemCatalogo[], consulta: string, max = 20): ResultadoActividad[] {
  const q = normaliza(consulta)
  if (q.length < 2) return []
  const porCodigo = new Map(todos.map(x => [x.c, x]))
  if (/^\d/.test(q)) return todos.filter(x => x.c.replace('.', '').startsWith(q.replace('.', ''))).slice(0, max)

  const buscadas = palabras(consulta)
  if (!buscadas.length) return []
  const out: ResultadoActividad[] = []
  const vistos = new Set<string>()
  const mete = (x: ResultadoActividad) => {
    const clave = x.c + '|' + (x.nombre || '')
    if (!vistos.has(clave)) { vistos.add(clave); out.push(x) }
  }
  // 1) El nombre corriente; 2) sus sinónimos.
  for (const pasada of [0, 1]) {
    for (const [nombre, codigo, tambien] of NEGOCIOS) {
      const item = porCodigo.get(codigo)
      if (item && casa(buscadas, palabras(pasada ? `${nombre} ${tambien || ''}` : nombre))) mete({ ...item, nombre })
    }
  }
  const yaPorNombre = new Set(out.map(x => x.c))
  // 3) La descripción oficial.
  for (const x of todos) if (!yaPorNombre.has(x.c) && casa(buscadas, palabras(x.d))) mete(x)
  return out.slice(0, max)
}
