// ⚠️ GENERADO desde lib/matching.ts con `npm run bot:matching`. NO EDITAR A MANO:
// los cambios se hacen en lib/matching.ts y se regenera este fichero.
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// lib/matching.ts
var matching_exports = {};
__export(matching_exports, {
  GENERICAS_ACTIVIDAD: () => GENERICAS_ACTIVIDAD,
  STOP_TOKENS: () => STOP_TOKENS,
  esConcesionDirecta: () => esConcesionDirecta,
  esParaEmpresas: () => esParaEmpresas,
  formatEuro: () => formatEuro,
  matchGrant: () => matchGrant,
  publicToGrant: () => publicToGrant,
  sectionLetter: () => sectionLetter,
  strip: () => strip,
  tituloCorto: () => tituloCorto,
  tokens: () => tokens
});
module.exports = __toCommonJS(matching_exports);

// public/data/provincias.json
var provincias_default = [{ id: "02", n: "Albacete", ccaa: "Castilla-La Mancha" }, { id: "03", n: "Alicante/Alacant", ccaa: "Valencia" }, { id: "04", n: "Almer\xEDa", ccaa: "Andaluc\xEDa" }, { id: "01", n: "Araba/\xC1lava", ccaa: "Pa\xEDs Vasco" }, { id: "33", n: "Asturias", ccaa: "Asturias" }, { id: "05", n: "\xC1vila", ccaa: "Castilla y Le\xF3n" }, { id: "06", n: "Badajoz", ccaa: "Extremadura" }, { id: "07", n: "Balears, Illes", ccaa: "Baleares" }, { id: "08", n: "Barcelona", ccaa: "Catalu\xF1a" }, { id: "48", n: "Bizkaia", ccaa: "Pa\xEDs Vasco" }, { id: "09", n: "Burgos", ccaa: "Castilla y Le\xF3n" }, { id: "10", n: "C\xE1ceres", ccaa: "Extremadura" }, { id: "11", n: "C\xE1diz", ccaa: "Andaluc\xEDa" }, { id: "39", n: "Cantabria", ccaa: "Cantabria" }, { id: "12", n: "Castell\xF3n/Castell\xF3", ccaa: "Valencia" }, { id: "51", n: "Ceuta", ccaa: "Ceuta" }, { id: "13", n: "Ciudad Real", ccaa: "Castilla-La Mancha" }, { id: "14", n: "C\xF3rdoba", ccaa: "Andaluc\xEDa" }, { id: "15", n: "Coru\xF1a, A", ccaa: "Galicia" }, { id: "16", n: "Cuenca", ccaa: "Castilla-La Mancha" }, { id: "20", n: "Gipuzkoa", ccaa: "Pa\xEDs Vasco" }, { id: "17", n: "Girona", ccaa: "Catalu\xF1a" }, { id: "18", n: "Granada", ccaa: "Andaluc\xEDa" }, { id: "19", n: "Guadalajara", ccaa: "Castilla-La Mancha" }, { id: "21", n: "Huelva", ccaa: "Andaluc\xEDa" }, { id: "22", n: "Huesca", ccaa: "Arag\xF3n" }, { id: "23", n: "Ja\xE9n", ccaa: "Andaluc\xEDa" }, { id: "24", n: "Le\xF3n", ccaa: "Castilla y Le\xF3n" }, { id: "25", n: "Lleida", ccaa: "Catalu\xF1a" }, { id: "27", n: "Lugo", ccaa: "Galicia" }, { id: "28", n: "Madrid", ccaa: "Madrid" }, { id: "29", n: "M\xE1laga", ccaa: "Andaluc\xEDa" }, { id: "52", n: "Melilla", ccaa: "Melilla" }, { id: "30", n: "Murcia", ccaa: "Murcia" }, { id: "31", n: "Navarra", ccaa: "Navarra" }, { id: "32", n: "Ourense", ccaa: "Galicia" }, { id: "34", n: "Palencia", ccaa: "Castilla y Le\xF3n" }, { id: "35", n: "Palmas, Las", ccaa: "Canarias" }, { id: "36", n: "Pontevedra", ccaa: "Galicia" }, { id: "26", n: "Rioja, La", ccaa: "La Rioja" }, { id: "37", n: "Salamanca", ccaa: "Castilla y Le\xF3n" }, { id: "38", n: "Santa Cruz de Tenerife", ccaa: "Canarias" }, { id: "40", n: "Segovia", ccaa: "Castilla y Le\xF3n" }, { id: "41", n: "Sevilla", ccaa: "Andaluc\xEDa" }, { id: "42", n: "Soria", ccaa: "Castilla y Le\xF3n" }, { id: "43", n: "Tarragona", ccaa: "Catalu\xF1a" }, { id: "44", n: "Teruel", ccaa: "Arag\xF3n" }, { id: "45", n: "Toledo", ccaa: "Castilla-La Mancha" }, { id: "46", n: "Valencia/Val\xE8ncia", ccaa: "Valencia" }, { id: "47", n: "Valladolid", ccaa: "Castilla y Le\xF3n" }, { id: "49", n: "Zamora", ccaa: "Castilla y Le\xF3n" }, { id: "50", n: "Zaragoza", ccaa: "Arag\xF3n" }];

// lib/geo.ts
var provincias = provincias_default;
function normKey(s) {
  const stripped = (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  return stripped.split(" ").filter(Boolean).sort().join("-");
}
var PROVINCIA_BY_KEY = /* @__PURE__ */ new Map();
for (const p of provincias) PROVINCIA_BY_KEY.set(normKey(p.n), p);
var PROVINCIA_ID_TO_ITEM = /* @__PURE__ */ new Map();
for (const p of provincias) PROVINCIA_ID_TO_ITEM.set(p.id, p);
function provinciaFromName(name) {
  const p = PROVINCIA_BY_KEY.get(normKey(name));
  return p ? { provincia: p.n, ccaa: p.ccaa } : null;
}
function regionScopeFromRegiones(regiones) {
  const list = (regiones || []).filter(Boolean);
  if (!list.length) return { wide: true, provincias: [] };
  const provincias2 = [];
  for (const r of list) {
    const m = /^(ES\d*)\s*-\s*(.+)$/i.exec(r.trim());
    const code = m ? m[1] : r.trim();
    const digits = (/^ES(\d*)/i.exec(code)?.[1] || "").length;
    if (digits === 0 || digits === 1 || digits === 2) return { wide: true, provincias: [] };
    if (m) {
      const g = provinciaFromName(m[2]);
      if (g) provincias2.push(g.provincia);
    }
  }
  return { wide: provincias2.length === 0, provincias: Array.from(new Set(provincias2)) };
}

// lib/matching.ts
function strip(s) {
  return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}
function tokens(s) {
  return strip(s || "").split(/[^a-z0-9+]+/).filter((t) => t.length >= 4);
}
var STOP_TOKENS = /* @__PURE__ */ new Set([
  // Vocabulario administrativo de convocatorias
  "comercio",
  "menor",
  "mayor",
  "establecimientos",
  "especializados",
  "productos",
  "otros",
  "otras",
  "actividad",
  "actividades",
  "servicios",
  "empresa",
  "empresas",
  "general",
  "varios",
  "diversos",
  "proyecto",
  "proyectos",
  "programa",
  "programas",
  "ayuda",
  "ayudas",
  "subvencion",
  "subvenciones",
  "convocatoria",
  "concesion",
  "entidad",
  "entidades",
  "beneficiarios",
  "solicitud",
  "solicitudes",
  "gastos",
  "importe",
  "plazo",
  "anual",
  "anuales",
  "nacional",
  "regional",
  "local",
  // Prosa comercial y relleno
  "nuestro",
  "nuestra",
  "nuestros",
  "nuestras",
  "ofrecemos",
  "trabajamos",
  "donde",
  "cada",
  "todos",
  "todas",
  "puede",
  "pueden",
  "desde",
  "hasta",
  "entre",
  "sobre",
  "para",
  "como",
  "este",
  "esta",
  "estos",
  "estas",
  "through",
  "traves",
  "calidad",
  "excelencia",
  "innovacion",
  "desarrollo",
  "mejora",
  "apoyo",
  "fomento",
  "impulso",
  "promocion",
  "gestion",
  "trabajo",
  "equipo",
  "equipos",
  "personas",
  "profesional",
  "profesionales",
  "sector",
  "sectores",
  "ambito",
  "nivel",
  "oportunidad",
  "oportunidades",
  "experiencia",
  "compromiso",
  "dedicacion",
  "entorno",
  "seguro",
  "juego",
  "creatividad",
  "bienestar",
  "familias",
  "ritmo",
  "crecer",
  "aprender",
  "descubrir",
  "compartir",
  "disfrutar",
  "acompanamiento",
  "autonomia",
  "estimulos",
  "pequeno",
  "propio",
  "lleno",
  "acogedor",
  "dirigido",
  "realizacion",
  "participacion",
  "formacion",
  "campos",
  "edicion",
  "estudios",
  "marcas",
  "mejores",
  "clientes"
]);
var GENERICAS_ACTIVIDAD = /* @__PURE__ */ new Set([
  "produccion",
  "distribucion",
  "fabricacion",
  "comercializacion",
  "elaboracion",
  "venta",
  "ventas",
  "reparacion",
  "mantenimiento",
  "instalacion",
  "instalaciones",
  "taller"
]);
function sectionLetter(div) {
  const n = parseInt(div, 10);
  if (isNaN(n)) return null;
  if (n <= 3) return "A";
  if (n <= 9) return "B";
  if (n <= 33) return "C";
  if (n === 35) return "D";
  if (n <= 39) return "E";
  if (n <= 43) return "F";
  if (n <= 47) return "G";
  if (n <= 53) return "H";
  if (n <= 56) return "I";
  if (n <= 63) return "J";
  if (n <= 66) return "K";
  if (n === 68) return "L";
  if (n <= 75) return "M";
  if (n <= 82) return "N";
  if (n === 84) return "O";
  if (n === 85) return "P";
  if (n <= 88) return "Q";
  if (n <= 93) return "R";
  if (n <= 96) return "S";
  if (n <= 98) return "T";
  return "U";
}
var IAE_ESPECIALES = {
  P411: "Q",
  // Médicos
  P421: "Q",
  // Odontólogos
  P451: "M",
  // Veterinarios (CNAE 75 → M)
  P460: "Q",
  // Fisioterapeutas, ópticos y otros sanitarios
  P321: "M",
  // Ingenieros
  P411A: "M",
  // Arquitectos y aparejadores
  P731: "M",
  // Abogados
  P741: "M",
  // Economistas, contables
  P742: "M",
  // Graduados sociales, gestores administrativos
  P751: "M",
  // Publicidad y relaciones públicas
  P763: "J",
  // Programadores y analistas informáticos (CNAE 62 → J)
  P776: "M",
  // Doctores, licenciados, técnicos y consultores
  P861: "R",
  // Pintores, escultores, ceramistas y artesanos
  A011: "R",
  // Actores
  A032: "R",
  // Cantantes, músicos
  A041: "R"
  // Maestros y directores de música
};
var SECTORES_TRANSVERSALES = /* @__PURE__ */ new Set(["72"]);
var IAE_DIVISION = {
  P411: "86",
  P421: "86",
  P451: "75",
  P460: "86",
  P321: "71",
  P411A: "71",
  P731: "69",
  P741: "69",
  P742: "69",
  P751: "73",
  P763: "62",
  P776: "70",
  P861: "90",
  A011: "90",
  A032: "90",
  A041: "90"
};
function iaeSectionLetter(epigrafe) {
  const code = String(epigrafe || "").trim().toUpperCase();
  if (IAE_ESPECIALES[code]) return IAE_ESPECIALES[code];
  if (/^[PA]/.test(code)) return null;
  const d = code.replace(/\D/g, "")[0];
  switch (d) {
    case "0":
      return "A";
    // ganadería independiente
    case "1":
      return "B";
    // energía y agua
    case "2":
      return "C";
    // extracción/transformación, química
    case "3":
      return "C";
    // industrias transformadoras de metales
    case "4":
      return "C";
    // otras manufactureras (alimentación, textil…)
    case "5":
      return "F";
    // construcción
    case "6":
      return "G";
    // comercio, restaurantes, hospedaje, reparaciones
    case "7":
      return "H";
    // transporte y comunicaciones
    case "8":
      return "K";
    // finanzas, seguros, servicios a empresas
    case "9":
      return "R";
    // otros servicios
    default:
      return null;
  }
}
function beneficiarioEncaja(benefArr, tipo) {
  for (const b of benefArr || []) {
    const s = strip(b);
    const noEcon = s.includes("no desarrollan");
    const soloJuridica = s.includes("personas juridicas") && !s.includes("persona fisica") && !s.includes("personas fisicas");
    const soloFisica = (s.includes("persona fisica") || s.includes("personas fisicas")) && !s.includes("personas juridicas") && !s.includes("persona juridica");
    if (tipo === "pyme") {
      if (s.includes("pyme") || s.includes("microempresa") || s.includes("pequena") || s.includes("mediana")) return true;
      if (s.includes("desarrollan actividad econ") && !noEcon && !soloFisica) return true;
    }
    if (tipo === "gran_empresa") {
      if (s.includes("gran empresa") || s.includes("grandes empresas")) return true;
      if (s.includes("desarrollan actividad econ") && !noEcon && !soloFisica) return true;
    }
    if (tipo === "autonomo") {
      if (s.includes("pyme")) return true;
      if ((/aut[oó]nom/.test(s) || s.includes("persona fisica") || s.includes("personas fisicas")) && !noEcon) return true;
      if (s.includes("desarrollan actividad econ") && !noEcon && !soloJuridica) return true;
    }
    if (tipo === "asociacion" || tipo === "fundacion") {
      if (s.includes("sin animo") || s.includes("asociaci") || s.includes("fundaci") || s.includes("no lucr") || noEcon) return true;
    }
    if (tipo === "cooperativa") {
      if (s.includes("cooperativa") || s.includes("economia social")) return true;
      if (s.includes("pyme") || s.includes("microempresa")) return true;
      if (s.includes("desarrollan actividad econ") && !noEcon && !soloFisica) return true;
    }
  }
  return false;
}
function esParaEmpresas(beneficiarios) {
  const lista = (beneficiarios || []).filter(Boolean);
  if (lista.length === 0) return true;
  return ["pyme", "autonomo", "gran_empresa", "cooperativa"].some((tipo) => beneficiarioEncaja(lista, tipo));
}
function esConcesionDirecta(tipoConvocatoria) {
  return strip(tipoConvocatoria || "").includes("concesion directa");
}
function formaJuridicaExigida(texto) {
  const s = strip(texto);
  if (/cooperativ|sociedad(es)? laboral|economia social/.test(s)) return "cooperativa";
  if (/empresas? de insercion|centros? especial(es)? de empleo/.test(s)) return "insercion";
  if (/sin animo de lucro|entidades no lucrativas/.test(s)) return "nolucrativa";
  return null;
}
function mencionaMiForma(texto, tipo) {
  const s = strip(texto);
  if (tipo === "pyme" || tipo === "gran_empresa") return /\bpyme|pequenas y medianas empresas|microempresa/.test(s);
  if (tipo === "autonomo") return /aut[oó]nom|cuenta propia|persona fisica/.test(s);
  if (tipo === "cooperativa") return /cooperativ|sociedad(es)? laboral|economia social/.test(s);
  if (tipo === "asociacion" || tipo === "fundacion") return /asociaci|fundaci|sin animo de lucro/.test(s);
  return false;
}
function formaIncompatible(c, org) {
  const texto = [c.titulo, c.finalidad].filter(Boolean).join(" ");
  const exigida = formaJuridicaExigida(texto);
  if (!exigida) return false;
  if (mencionaMiForma(texto, org.tipo_entidad)) return false;
  const t = org.tipo_entidad;
  if (exigida === "cooperativa") return t !== "cooperativa";
  if (exigida === "nolucrativa") return t !== "asociacion" && t !== "fundacion";
  return t === "pyme" || t === "autonomo" || t === "gran_empresa";
}
var PROVINCIAS_ES = [
  "alava",
  "albacete",
  "alicante",
  "almeria",
  "asturias",
  "avila",
  "badajoz",
  "baleares",
  "barcelona",
  "burgos",
  "caceres",
  "cadiz",
  "cantabria",
  "castellon",
  "ceuta",
  "ciudad real",
  "cordoba",
  "cuenca",
  "girona",
  "granada",
  "guadalajara",
  "guipuzcoa",
  "huelva",
  "huesca",
  "jaen",
  "la rioja",
  "las palmas",
  "leon",
  "lleida",
  "lugo",
  "madrid",
  "malaga",
  "melilla",
  "murcia",
  "navarra",
  "ourense",
  "palencia",
  "pontevedra",
  "salamanca",
  "segovia",
  "sevilla",
  "soria",
  "tarragona",
  "tenerife",
  "teruel",
  "toledo",
  "valencia",
  "valladolid",
  "vizcaya",
  "zamora",
  "zaragoza"
];
var CCAA_ES = [
  "andalucia",
  "aragon",
  "asturias",
  "baleares",
  "canarias",
  "cantabria",
  "castilla-la mancha",
  "castilla la mancha",
  "castilla y leon",
  "cataluna",
  "catalu\xF1a",
  "extremadura",
  "galicia",
  "la rioja",
  "madrid",
  "murcia",
  "navarra",
  "pais vasco",
  "euskadi",
  "valencia",
  "comunidad valenciana",
  "ceuta",
  "melilla"
];
function lugaresAjenos(texto, org) {
  const hay = strip(texto);
  const propios = new Set([strip(org.ccaa || ""), strip(org.provincia || ""), strip(org.municipio || "")].filter(Boolean));
  const fuera = [];
  for (const lugar of [...PROVINCIAS_ES, ...CCAA_ES]) {
    if (propios.has(lugar)) continue;
    if (new RegExp(`(^|[^a-z])${lugar}([^a-z]|$)`).test(hay)) {
      if (lugar === "leon" && /castilla y leon/.test(hay)) continue;
      if (propios.has(lugar)) continue;
      fuera.push(lugar);
    }
  }
  return fuera;
}
function compartenSector(cnaesObjetivo, org) {
  const grupos = /* @__PURE__ */ new Set();
  const add = (v) => {
    const d = String(v || "").replace(/\D/g, "").slice(0, 3);
    if (d.length >= 2) grupos.add(d);
  };
  for (const c of org.cnaes || []) add(c);
  if (org.cnae) add(org.cnae);
  if (!grupos.size) return false;
  for (const objetivo of cnaesObjetivo) {
    const d = String(objetivo || "").replace(/\D/g, "").slice(0, 3);
    if (d.length >= 2 && grupos.has(d)) return true;
  }
  return false;
}
function matchGrant(c, org, todayISO) {
  const reasons = [];
  if (esConcesionDirecta(c.tipo_convocatoria)) return { match: false, score: 0, reasons: [], tier: null };
  const isRadar = !!c.fuente && c.fuente !== "bdns";
  const open = isRadar || !!c.fecha_fin && c.fecha_fin >= todayISO;
  if (!open) return { match: false, score: 0, reasons: [], tier: null };
  if (isRadar) {
    const ajenos = lugaresAjenos([c.titulo, c.finalidad, ...c.beneficiarios || []].join(" "), org);
    if (ajenos.length) return { match: false, score: 0, reasons: [], tier: null };
  }
  if (formaIncompatible(c, org)) return { match: false, score: 0, reasons: [], tier: null };
  if (c.cnaes_objetivo && c.cnaes_objetivo.length && !compartenSector(c.cnaes_objetivo, org)) {
    return { match: false, score: 0, reasons: [], tier: null };
  }
  const estatal = (c.nivel1 || "").toUpperCase() === "ESTATAL";
  let score = 10;
  if (estatal) {
    reasons.push("\xC1mbito estatal");
  } else {
    if (!c.ccaa || c.ccaa !== org.ccaa) return { match: false, score: 0, reasons: [], tier: null };
    const prov = strip(org.provincia || "");
    const muni = strip(org.municipio || "");
    const scope = regionScopeFromRegiones(c.regiones);
    if (!scope.wide && scope.provincias.length && prov) {
      if (!scope.provincias.some((p) => strip(p) === prov)) return { match: false, score: 0, reasons: [], tier: null };
    }
    const isLocal = (c.nivel1 || "").toUpperCase() === "LOCAL";
    if (isLocal) {
      const cProv = strip(c.provincia || "");
      const organoTxt = strip(c.organo || "");
      const muniHit = !!muni && organoTxt.includes(muni);
      const provHit = !!prov && (cProv === prov || organoTxt.includes(prov));
      if (!muniHit && !provHit) {
        if (prov || muni) return { match: false, score: 0, reasons: [], tier: null };
        reasons.push(`Tu CCAA (${org.ccaa})`);
      } else {
        score += 15;
        reasons.push(muniHit ? `Tu municipio (${org.municipio})` : `Tu provincia (${org.provincia})`);
      }
    } else if (!scope.wide && scope.provincias.length && prov) {
      score += 15;
      reasons.push(`Tu provincia (${org.provincia})`);
    } else {
      reasons.push(`Tu CCAA (${org.ccaa})`);
    }
  }
  const divs = /* @__PURE__ */ new Set();
  const letters = /* @__PURE__ */ new Set();
  const lettersIae = /* @__PURE__ */ new Set();
  const addCnae = (v) => {
    const d = String(v).replace(/\D/g, "").slice(0, 2);
    if (d) {
      divs.add(d);
      const L = sectionLetter(d);
      if (L) letters.add(L);
    }
  };
  const addIae = (v) => {
    const d = IAE_DIVISION[String(v || "").trim().toUpperCase()];
    if (d) {
      divs.add(d);
      const L2 = sectionLetter(d);
      if (L2) letters.add(L2);
      return;
    }
    const L = iaeSectionLetter(v);
    if (L) {
      letters.add(L);
      lettersIae.add(L);
    }
  };
  for (const code of org.cnaes || []) addCnae(code);
  if (org.cnae) addCnae(org.cnae);
  for (const ep of org.iaes || []) addIae(ep);
  if (org.iae) addIae(org.iae);
  let sectorMatch = false;
  const todas = c.sectores || [];
  const sect = todas.filter((s) => !SECTORES_TRANSVERSALES.has(String(s.codigo || "").replace(/\D/g, "").slice(0, 2)));
  const focused = todas.length <= 8 && sect.length > 0;
  if (focused && (divs.size || letters.size)) {
    for (const s of sect) {
      const code = (s.codigo || "").trim();
      if (/^\d/.test(code)) {
        const d = code.replace(/\D/g, "").slice(0, 2);
        if (divs.has(d) || !divs.size && lettersIae.has(sectionLetter(d) || "")) {
          sectorMatch = true;
          break;
        }
      } else if (letters.has(code.slice(0, 1).toUpperCase())) {
        sectorMatch = true;
        break;
      }
    }
  }
  if (sectorMatch) {
    score += 45;
    reasons.push("Tu sector encaja");
  }
  if (focused && (divs.size || letters.size) && !sectorMatch) {
    return { match: false, score: 0, reasons: [], tier: null };
  }
  const benefMatch = beneficiarioEncaja(c.beneficiarios, org.tipo_entidad);
  if (benefMatch) {
    score += 25;
    reasons.push("Encaja con tu tipo de entidad");
  }
  const benefList = c.beneficiarios || [];
  const benefEspecifico = benefList.length > 0 && benefList.length <= 5;
  if (!isRadar && benefEspecifico && !benefMatch) return { match: false, score: 0, reasons: [], tier: null };
  const profileTokens = /* @__PURE__ */ new Set([...tokens(org.keywords), ...tokens(org.actividad), ...tokens(org.cnae_desc), ...tokens(org.iae_desc)]);
  for (const t of STOP_TOKENS) profileTokens.delete(t);
  for (const geo of [org.ccaa, org.provincia, org.municipio]) for (const t of tokens(geo)) profileTokens.delete(t);
  let kwHits = 0, kwEspecificas = 0;
  if (profileTokens.size) {
    const hay = strip([
      c.titulo,
      c.finalidad,
      ...focused ? sect.map((s) => s.descripcion) : [],
      ...c.beneficiarios || []
    ].join(" "));
    for (const t of profileTokens) {
      if (new RegExp(`(^|[^a-z0-9])${t}([^a-z0-9]|$)`).test(hay)) {
        kwHits++;
        if (!GENERICAS_ACTIVIDAD.has(t)) kwEspecificas++;
      }
    }
    if (kwHits > 0) {
      score += Math.min(30, kwHits * 12);
      reasons.push(`${kwHits} palabra(s) clave`);
    }
  }
  const se\u00F1alSuficiente = sectorMatch || kwHits >= 2 && kwEspecificas >= 1;
  const tier = se\u00F1alSuficiente ? "sector" : null;
  return { match: tier !== null, score: Math.min(100, score), reasons, tier };
}
var TRAILING_BOILERPLATE = [
  /,?\s*(en|para)\s+la\s+(comunidad( aut[oó]noma)?|ciudad|provincia)\s+de\s+[\wÀ-ÿ][\wÀ-ÿ\s]*$/i,
  /,?\s*en\s+el\s+[aá]mbito\s+de\s+[\wÀ-ÿ][\wÀ-ÿ\s]*$/i,
  /,?\s*(para|durante|correspondientes?\s+a)\s+el\s+(año|ejercicio)\s+\d{4}\.?$/i,
  /,?\s*\d{4}\.?$/
];
function tituloCorto(t, max = 120) {
  let s = (t || "").replace(/\s+/g, " ").trim();
  const m = s.match(/(subvenci\w*|ayudas?\b|becas?\b|premios?\b|l[ií]neas? de ayuda|bono\w*)[\s\S]*/i);
  if (m) s = m[0].trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const re of TRAILING_BOILERPLATE) {
      const next = s.replace(re, "").trim();
      if (next !== s && next.length >= 20) {
        s = next;
        changed = true;
      }
    }
  }
  s = s.replace(/[\s,;.:]+$/, "");
  if (s) s = s.charAt(0).toUpperCase() + s.slice(1);
  if (s.length > max) s = s.slice(0, max - 3).replace(/\s+\S*$/, "") + "\u2026";
  return s || (t || "");
}
function formatEuro(n) {
  if (n == null) return "";
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " \u20AC";
}
function ambitoFromNivel(nivel1) {
  const n = (nivel1 || "").toUpperCase();
  if (n === "ESTATAL") return "nacional";
  if (n === "LOCAL") return "local";
  return "auton\xF3mico";
}
function publicToGrant(c, orgId, matchReason) {
  const tipo = c.fuente === "europea" ? "europeo" : c.fuente === "privada" ? "privada" : "publica";
  const ambito = c.fuente === "europea" ? "europeo" : ambitoFromNivel(c.nivel1);
  const importeReal = c.importe_beneficiario || null;
  return {
    org_id: orgId,
    titulo: tituloCorto(c.titulo),
    organismo: c.organo || (c.nivel1 ? c.nivel1 : ""),
    tipo,
    ambito,
    importe_max: importeReal || formatEuro(c.presupuesto_total),
    importe_es_total: !importeReal && c.presupuesto_total != null,
    plazo_solicitud: c.fecha_fin,
    fecha_publicacion: c.fecha_inicio,
    resumen: c.resumen_periodista || (c.finalidad ? `Finalidad: ${c.finalidad}.` : ""),
    elegibilidad: (c.beneficiarios || []).join(", "),
    requisitos: "",
    url: c.bases_url || "",
    url_bases: c.bases_url || "",
    status: "pendiente",
    prioridad: 2,
    tags: (c.sectores || []).map((s) => s.descripcion).slice(0, 3),
    notas: `Importada de la BDNS (${c.codigo_bdns}). ${matchReason || ""}`.trim(),
    source: "bdns",
    codigo_bdns: c.codigo_bdns,
    auto_found: true
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GENERICAS_ACTIVIDAD,
  STOP_TOKENS,
  esConcesionDirecta,
  esParaEmpresas,
  formatEuro,
  matchGrant,
  publicToGrant,
  sectionLetter,
  strip,
  tituloCorto,
  tokens
});
