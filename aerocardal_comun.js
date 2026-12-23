/* =============================================================================
   AEROCARDAL — MOTOR OPERACIONAL COMÚN
   Lo cargan dashboard.html y planificacion.html. Aquí viven los pilotos, la
   flota, las reglas DAN 135 / Ley 20.321, la hora de Chile, los datos
   compartidos de Drive y la evaluación de disponibilidad. Cualquier cambio de
   reglas o de personal se hace en este archivo y aplica a ambas apps.
   ============================================================================= */

/* =========================================================================
   0. CONFIGURACIÓN INSTITUCIONAL Y CONSTANTES NORMATIVAS
   ========================================================================= */
const DEFAULT_GOOGLE_CLIENT_ID = "564615812844-qm031dmrbmki9f3dc1kp6sc6m38ecfgh.apps.googleusercontent.com";

// Matriculas y material. En caso de discrepancia prevalece el EFB, que es la
// fuente de verdad de la flota. Las marcadas (EFB) vienen de su aeronavesDB;
// el resto no figura alli y se conserva como respaldo.
// El EFB no distingue A109S de A109SP: sus helicopteros entran como A109S.
const FLEET_REG_TO_MAT = {
  "CC-DLI": "L-410", "CC-DPA": "L-410", "CC-DPB": "L-410",   // (EFB)
  "CC-DPC": "L-410",
  "CC-DRS": "PC-24",                                          // (EFB)
  "CC-CWV": "PC-24", "CC-DGC": "PC-24",
  "CC-AOA": "G-150", "CC-CWK": "G-150",                       // (EFB)
  "CC-CRG": "G-150", "CC-DFF": "G-150",
  "CC-CWC": "D-228", "CC-CWX": "D-228",                       // (EFB)
  "CC-CWD": "D-228", "CC-CWE": "D-228",
  "CC-ANY": "PC-12",                                          // (EFB)
  "CC-DFG": "PC-12", "CC-DFH": "PC-12",
  "CC-AHY": "A109S", "CC-ANZ": "A109S", "CC-DBA": "A109S", "CC-ACK": "A109S",   // (EFB)
  "CC-AHC": "A109S", "CC-AHD": "A109SP"
};

// hab: materiales en que vuela (PIC o SIC). picHab: materiales en que puede ser
// comandante; si no se indica, es igual a hab. Mohr no es PIC en PC-24.
const PILOTOS_DB = [
  { ini: "JA", apellido: "Arellano", nombrePila: "José", displayName: "Arellano, José", full: "Arellano G., José", rut: "8.621.855-0", lic: "TLA 1641", hab: ["D-228", "PC-12", "A109S", "A109SP"] },
  { ini: "JPA", apellido: "Arevalo", nombrePila: "Juan Pablo", displayName: "Arevalo, Juan Pablo", full: "Arevalo, Juan Pablo", rut: "11.371.016-0", lic: "40", hab: ["A109S", "A109SP"] },
  { ini: "FC", apellido: "Casasempere", nombrePila: "Felipe", displayName: "Casasempere, Felipe", full: "Casasempere G., Felipe", rut: "15.781.258-0", lic: "TLA 2114", hab: ["D-228", "L-410", "PC-12"] },
  { ini: "AC", apellido: "Castro", nombrePila: "Alfredo", displayName: "Castro, Alfredo", full: "Castro C., Alfredo", rut: "7.155.617-4", lic: "TLA 920", hab: ["D-228", "G-150"] },
  { ini: "RE", apellido: "Espinosa", nombrePila: "Ricardo", displayName: "Espinosa, Ricardo", full: "Espinosa U., Ricardo", rut: "6.827.727-2", lic: "TLA 674", hab: ["D-228", "G-150"] },
  { ini: "FE", apellido: "Esquivel", nombrePila: "Francisco", displayName: "Esquivel, Francisco", full: "Esquivel C., Francisco", rut: "10.609.692-9", lic: "TLA 1899", hab: ["PC-24"] },
  { ini: "IF", apellido: "Fabry", nombrePila: "Iván", displayName: "Fabry, Iván", full: "Fabry R., Iván", rut: "6.111.339-8", lic: "1359", hab: ["D-228", "G-150", "L-410"] },
  { ini: "CG", apellido: "Gonzalez", nombrePila: "Claudio", displayName: "Gonzalez, Claudio", full: "Gonzalez, Claudio", rut: "12.217.126-4", lic: "372", hab: ["A109S", "A109SP"] },
  { ini: "FG", apellido: "Guiñez", nombrePila: "Felipe", displayName: "Guiñez, Felipe", full: "Guiñez A., Felipe", rut: "15.771.343-4", lic: "TLA 2217", hab: ["D-228", "G-150", "L-410"] },
  { ini: "EI", apellido: "Inostroza", nombrePila: "Esteban", displayName: "Inostroza, Esteban", full: "Inostroza L., Esteban", rut: "12.120.521-1", lic: "TLA 1256", hab: ["D-228", "G-150", "L-410"] },
  { ini: "AK", apellido: "Kaufmann", nombrePila: "Alexander", displayName: "Kaufmann, Alexander", full: "Kaufmann R., Alexander", rut: "6.926.596-0", lic: "PCA 4185", hab: ["G-150", "PC-12"] },
  { ini: "EM", apellido: "Mancini", nombrePila: "Enrique", displayName: "Mancini, Enrique", full: "Mancini A., Enrique", rut: "19.310.398-7", lic: "PCA 4148", sicAvion: true, hab: ["D-228", "L-410", "PC-12"], picHab: [] },
  { ini: "NM", apellido: "Mohr", nombrePila: "Nicolás", displayName: "Mohr, Nicolás", full: "Mohr S., Nicolás", rut: "18.239.044-5", lic: "TLA 2064", hab: ["D-228", "G-150", "PC-12", "PC-24"], picHab: ["D-228", "G-150", "PC-12"] },
  { ini: "CM", apellido: "Muñoz", nombrePila: "Claudio", displayName: "Muñoz, Claudio", full: "Muñoz P., Claudio", rut: "7.999.795-1", lic: "TLA 921", hab: ["D-228", "PC-12", "L-410"] },
  { ini: "JO", apellido: "Oyarzún", nombrePila: "José", displayName: "Oyarzún, José", full: "Oyarzún M., José", rut: "16.239.897-0", lic: "TLA 2387", sicAvion: true, hab: ["PC-24", "L-410"], picHab: [] },
  { ini: "SS", apellido: "Saez", nombrePila: "Sebastian", displayName: "Saez, Sebastian", full: "Saez X., Sebastian", rut: "17.090.129-0", lic: "PCA 3535", sicAvion: true, hab: ["L-410"], picHab: [] },
  { ini: "MS", apellido: "Solano", nombrePila: "Mauricio", displayName: "Solano, Mauricio", full: "Solano P., Mauricio", rut: "14.322.271-3", lic: "TLA 1657", hab: ["D-228", "G-150", "L-410"] },
  { ini: "CV", apellido: "Vásquez", nombrePila: "Cristhian", displayName: "Vásquez, Cristhian", full: "Vásquez F., Cristhian", rut: "15.549.870-6", lic: "PCA 3435", sicAvion: true, hab: ["D-228", "L-410", "A109S", "A109SP"], picHab: ["A109S", "A109SP"] },
  { ini: "MV", apellido: "Vega", nombrePila: "Matías", displayName: "Vega, Matías", full: "Vega C., Matías", rut: "16.510.381-5", lic: "TLA 2420", sicAvion: true, hab: ["L-410", "G-150"], picHab: [] },
  { ini: "KW", apellido: "Wobbe", nombrePila: "Klaus", displayName: "Wobbe, Klaus", full: "Wobbe S., Klaus", rut: "14.103.915-6", lic: "TLA 1741", hab: ["D-228", "G-150", "L-410", "PC-24"] }
];

const DAN135 = {
  MAX_5D_MIN: 34 * 60,
  MAX_10D_MIN: 68 * 60,
  MAX_MONTH_MIN: 100 * 60,
  MAX_90D_MIN: 270 * 60,
  MAX_YEAR_MIN: 1000 * 60,      // 1.000 h de TV por año calendario (135.605 (b)(2)(i)(F))
  // Cambio de longitud geográfica en un PSV (135.605 (b)(3)(iii)): desde 45° se suman 2 h al
  // descanso, y 30 min más por cada 15° adicionales.
  LONGITUD_UMBRAL_GRADOS: 45,
  LONGITUD_EXTRA_MIN: 120,
  LONGITUD_PASO_GRADOS: 15,
  LONGITUD_PASO_EXTRA_MIN: 30,
  PSV_NOMINAL_MIN: 12 * 60,
  TRASLADO_HACIA_DESCANSO_MIN: 30,
  TRASLADO_DESDE_DESCANSO_MIN: 30,
  PRESENTACION_A_DESPEGUE_MIN: 60,
  // Piloto DISPONIBLE en casa: desde que se le llama hasta el despegue
  // pasan 2 h (1 h para presentarse + 1 h de presentación a despegue).
  REACCION_DISPONIBLE_MIN: 120,
  RECENT_EXP_LIMIT_DAYS: 90,
  RECENT_EXP_MIN_EVENTS: 3,   // 3 despegues y 3 aterrizajes en los ultimos 90 dias
  RECENT_EXP_WARN_REM_DAYS: 15,
  REST_TABLE: { 7:10, 8:12, 9:13, 10:14, 11:15, 12:15, 13:16, 14:17, 15:17, 16:18, 17:19, 18:20 }
};

const KEYS = {
  FLIGHTS: "aerocardal_ops_v3_flights",
  ACTIVITIES: "aerocardal_ops_v2_activities",
  QUALIFICATIONS: "aerocardal_ops_v1_qualifications",
  BASELINE_90D: "aerocardal_ops_v1_baseline90d",
  CONSEC_AUTH: "aerocardal_ops_v1_consec_auth",
  DIAS_LIBRES: "aerocardal_ops_v1_dias_libres",
  OPS_SETTINGS: "aerocardal_ops_v1_settings",
  CLIENT_ID: "aerocardal_ops_google_client_id",
  SESSION_TOKEN: "aerocardal_ops_drive_token",
  SESSION_TOKEN_EXP: "aerocardal_ops_drive_token_exp",
  SESSION_HAS_AUTH: "aerocardal_ops_drive_has_auth"
};

/* =========================================================================
   1. UTILIDADES DE NORMALIZACIÓN, FECHAS Y CLT
   ========================================================================= */
const DIAS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const MESES_ES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

/* =========================================================================
   ZONA HORARIA FIJA: todo el dashboard razona en hora de Chile continental
   sin depender de como este configurado el equipo. Evita el desfase de una
   hora cuando el PC usa un offset fijo UTC-3 en vez de la zona
   America/Santiago, que en horario de verano queda corrido.
   ========================================================================= */
const CLT_TZ = "America/Santiago";

const _cltFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: CLT_TZ, hour12: false,
  year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit"
});

const _pad2 = (n) => String(n).padStart(2, "0");

// Partes de un instante, expresadas en hora de Chile
function cltParts(ms) {
  const p = {};
  for (const part of _cltFmt.formatToParts(ms)) {
    if (part.type !== "literal") p[part.type] = part.value;
  }
  return {
    year: +p.year, month: +p.month, day: +p.day,
    hour: (+p.hour) % 24, minute: +p.minute, second: +p.second
  };
}

// Desfase vigente de Chile en ese instante, en minutos (-180 o -240)
function cltOffsetMin(ms) {
  const p = cltParts(ms);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return (asUtc - Math.floor(ms / 1000) * 1000) / 60000;
}

// Hora de pared chilena -> instante. Dos pasadas porque el desfase
// depende del propio instante que se esta resolviendo.
function cltToMs(isoDate, hhmm) {
  const [y, mo, d] = String(isoDate || "").split("-").map(Number);
  const [h, mi] = String(hhmm || "00:00").split(":").map(Number);
  if (!y || !mo || !d) return NaN;
  const wall = Date.UTC(y, mo - 1, d, h || 0, mi || 0, 0);
  let ms = wall;
  for (let i = 0; i < 2; i++) {
    const next = wall - cltOffsetMin(ms) * 60000;
    if (next === ms) break;
    ms = next;
  }
  return ms;
}

function cltISODate(ms) { const p = cltParts(ms); return `${p.year}-${_pad2(p.month)}-${_pad2(p.day)}`; }

function cltDayOfWeek(ms) { const p = cltParts(ms); return new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); }

function cltTodayISO() { return cltISODate(Date.now()); }

/* =========================================================================
   ESCAPE DE DATOS EXTERNOS
   Los JSON de Drive los escriben varias personas y el EFB genera campos
   libres (POV, notas, observaciones). Nada de eso entra crudo en el HTML.
   ========================================================================= */
function esc(v) {
  if (v === null || v === undefined) return "";
  return String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Para atributos href: solo se admiten http y https.
function escUrl(u) {
  const v = String(u || "").trim();
  return /^https?:\/\//i.test(v) ? esc(v) : "";
}

// Para argumentos de onclick entre comillas simples.
function escJs(v) {
  return String(v === null || v === undefined ? "" : v)
    .replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "&quot;")
    .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/\r?\n/g, " ");
}

function normalizeStr(s) {
  return (s || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase();
}

function normalizeMaterialCode(rawMat, aircraftReg = "") {
  const m = normalizeStr(rawMat).replace(/\s+/g, "");
  if (m.includes("PC24") || m.includes("PC-24")) return "PC-24";
  if (m.includes("L410") || m.includes("L-410") || m.includes("LET410")) return "L-410";
  if (m.includes("G150") || m.includes("G-150")) return "G-150";
  if (m.includes("D228") || m.includes("D-228") || m.includes("DO228")) return "D-228";
  if (m.includes("PC12") || m.includes("PC-12")) return "PC-12";
  if (m === "A109SP") return "A109SP";
  if (m === "A109S") return "A109S";
  if (m.startsWith("A109")) return "A109S";
  const reg = normalizeStr(aircraftReg).replace(/\s+/g, "");
  if (FLEET_REG_TO_MAT[reg]) return FLEET_REG_TO_MAT[reg];
  return rawMat ? rawMat.toString().trim().toUpperCase() : "";
}

function pilotMatchesMaterial(pilot, matFilter) {
  if (!matFilter || matFilter === "TODOS") return true;
  if (matFilter === "A109") return pilot.hab.some(h => h.startsWith("A109"));
  return pilot.hab.includes(matFilter);
}

function materialMatchesFilter(matCode, matFilter) {
  if (!matFilter || matFilter === "TODOS") return true;
  if (matFilter === "A109") return matCode.startsWith("A109");
  return matCode === matFilter;
}

function resolvePilotIni(rawCrewVal) {
  const clean = normalizeStr(rawCrewVal);
  if (!clean) return "";
  const lista = PILOTOS_PARA_RESOLVER.length ? PILOTOS_PARA_RESOLVER : PILOTOS_DB;
  const byIni = lista.find(p => normalizeStr(p.ini) === clean);
  if (byIni) return byIni.ini;
  const byName = lista.find(p =>
    normalizeStr(p.displayName) === clean ||
    normalizeStr(`${p.nombrePila} ${p.apellido}`) === clean ||
    normalizeStr(p.apellido) === clean ||
    normalizeStr(p.full).includes(clean)
  );
  if (byName) return byName.ini;
  return clean;
}

function picHabDe(pilot) { return Array.isArray(pilot.picHab) ? pilot.picHab : pilot.hab; }

function isPilotRatedForMaterial(pilot, material) {
  if (!pilot || !material) return false;
  if (material === "A109") return pilot.hab.some(h => h.startsWith("A109"));
  return pilot.hab.includes(material);
}

function isPilotPicForMaterial(pilot, material) {
  if (!isPilotRatedForMaterial(pilot, material)) return false;
  const pic = picHabDe(pilot);
  if (material === "A109") return pic.some(h => h.startsWith("A109"));
  return pic.includes(material);
}

function getPilotRoleForMaterial(pilot, mat) {
  if (mat && mat !== "TODOS") return isPilotPicForMaterial(pilot, mat) ? "PIC" : "SIC";
  const pic = picHabDe(pilot);
  const sicEn = pilot.hab.filter(h => !pic.includes(h));
  if (sicEn.length === 0) return "PIC";
  if (pic.length === 0) return "SIC";
  const picSoloHeli = pic.every(h => h.startsWith("A109"));
  const sicSoloAvion = sicEn.every(h => !h.startsWith("A109"));
  if (picSoloHeli && sicSoloAvion) return "SIC Avión / PIC Heli";
  return `PIC (SIC ${sicEn.join("/")})`;
}

function msToLocalISODate(ms) {
  return cltISODate(ms);
}

function addDaysToISODate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${_pad2(dt.getUTCMonth() + 1)}-${_pad2(dt.getUTCDate())}`;
}

function isoDateStartMs(isoDate) {
  return cltToMs(isoDate, "00:00");
}

function normalizeDateToISO(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return cltTodayISO();
  const s = dateStr.trim();
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  const dmyMatch = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  return cltTodayISO();
}

function formatCltDateTime(ms) {
  if (!ms || isNaN(ms)) return "Fecha inválida";
  const p = cltParts(ms);
  const dia = DIAS_ES[cltDayOfWeek(ms)];
  return `${dia} ${_pad2(p.day)}/${_pad2(p.month)} - ${_pad2(p.hour)}:${_pad2(p.minute)} CLT`;
}

function formatCltShortTime(ms) {
  const p = cltParts(ms);
  return `${_pad2(p.hour)}:${_pad2(p.minute)}`;
}

function formatHHMM(totalMin) {
  const abs = Math.max(0, Math.round(totalMin));
  return `${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

function formatHoursDecimal(totalMin) {
  return (Math.max(0, totalMin) / 60).toFixed(1) + "h";
}

function parseHHMMToMin(str) {
  if (str === null || str === undefined) return null;
  const clean = str.toString().trim().replace(/[^0-9]/g, "");
  if (clean.length < 3) return null;
  const p = clean.padStart(4, "0").slice(0, 4);
  const h = parseInt(p.slice(0, 2), 10);
  const m = parseInt(p.slice(2, 4), 10);
  if (isNaN(h) || isNaN(m) || h > 23 || m > 59) return null;
  return h * 60 + m;
}

/* =========================================================================
   REQUERIMIENTO 1: CÁLCULO DE DESCANSO + 60 MIN (30m HACIA + 30m DESDE)
   ========================================================================= */
// NOTA: la tabla de descanso DAN 135 se aplica igual en base y en posta.
// baseType no altera el cálculo; se conserva en el vuelo y se muestra al
// despachador, pero no hay regla diferenciada implementada.
/* Longitud de cada aeródromo (grados, oeste negativo). Copiada de AERODROMOS_COORD de
   planificacion.html (planilla Aeropuertos.xlsx, hoja «Aeródromos»: 309 de Chile y 95 de
   Sudamérica). Solo se usa para la regla de cambio de longitud del descanso. */
const DAN135_LONGITUD_AERODROMO = {
  "SCAR": -70.339714, "SCAE": -70.289167, "SCDA": -70.181389, "SCKP": -68.680278, "SCFA": -70.445000, "SCLE": -69.129722, "SCPA": -70.348889, "SCCF": -68.903056,
  "SCNE": -69.705000, "SCSL": -68.303056, "SCSM": -68.382778, "SCPE": -68.158333, "SCOR": -69.877778, "SCUA": -69.510000, "SCTT": -70.376667, "SCBE": -70.062500,
  "SCTQ": -70.088889, "SCCL": -70.795278, "SCAT": -70.779167, "SCGV": -71.467222, "SCRA": -70.607222, "SCHA": -70.413611, "SCEI": -69.474167, "SCES": -69.765278,
  "SCFF": -71.061944, "SCHU": -71.145442, "SCLL": -70.755278, "SCCG": -70.954444, "SCCB": -71.070833, "SCIL": -71.109167, "SCNP": -71.247222, "SCUU": -71.243333,
  "SCSE": -71.199444, "SCLV": -71.395833, "SCOV": -71.176111, "SCOA": -71.620556, "SCFJ": -71.582500, "SCOT": -71.399722, "SCDI": -71.507778, "SCUN": -71.351667,
  "SCQT": -71.362500, "SCXB": -71.013333, "SCNK": -70.618333, "SCVC": -70.046111, "SCVN": -70.741667, "SCDL": -70.993056, "SCRS": -71.405556, "SCTW": -71.331944,
  "SCFL": -71.377500, "SCCS": -71.456389, "SCBL": -71.522222, "SCIP": -109.421667, "SCIR": -78.929167, "SCLQ": -71.258611, "SCAN": -70.646667, "SCOM": -71.172222,
  "SCSP": -70.800000, "SCQL": -71.246389, "SCER": -71.521667, "SCSF": -70.705000, "SCSN": -71.615833, "SCRD": -71.557500, "SCVM": -71.478611, "SCCP": -71.287778,
  "SCHC": -70.650611, "SCPD": -70.683842, "SCVH": -70.708889, "SCCV": -71.166389, "SCBQ": -70.685833, "SCTA": -70.855000, "SCHL": -70.915194, "SCKL": -70.851111,
  "SCTB": -70.547222, "SCME": -71.110278, "SCMP": -71.192431, "SCTS": -71.260833, "SCAB": -71.289167, "SCEP": -70.510278, "SCZE": -70.549444, "SCEL": -70.793803,
  "SCEG": -70.913056, "SCOS": -70.995833, "SCAD": -70.976208, "SCSA": -70.880000, "SCLC": -70.582250, "SCDG": -71.568056, "SCMH": -71.550936, "SCSO": -71.527222,
  "SCMZ": -71.455903, "SCRP": -71.512500, "SCTU": -71.720000, "SCLT": -71.938056, "SCVZ": -71.563333, "SCLU": -71.663889, "SCRW": -72.045278, "SCSV": -71.385833,
  "SCPW": -71.168889, "SCHG": -71.371111, "SCMU": -71.949167, "SCMN": -71.967500, "SCPM": -72.019722, "SCPO": -70.964167, "SCRG": -70.775694, "SCRL": -71.481667,
  "SCGL": -71.531111, "SCMR": -71.514722, "SCSD": -70.968333, "SCUZ": -71.386111, "SCBD": -71.287222, "SCPT": -71.375833, "SCCN": -72.327222, "SCCA": -72.225000,
  "SCCT": -72.391111, "SCZR": -71.732778, "SCIC": -71.216389, "SCKI": -71.202778, "SCXA": -71.070833, "SCAV": -71.373889, "SCLN": -71.547778, "SCMS": -71.594444,
  "SCMO": -71.418611, "SCEO": -71.857500, "SCVB": -71.565556, "SCKE": -72.645833, "SCUE": -71.763056, "SCBU": -71.831944, "SCHP": -71.779722, "SCYR": -71.741111,
  "SCDS": -71.766667, "SCGI": -71.828611, "SCUM": -71.330278, "SCBV": -71.296667, "SCRO": -71.032778, "SCED": -71.585278, "SCSK": -71.303611, "SCSJ": -71.699944,
  "SCMG": -72.003889, "SCTL": -71.601444, "SCLI": -72.050833, "SCVQ": -72.065000, "SCVK": -72.019917, "SCUL": -72.417361, "SCFK": -72.016667, "SCCH": -72.031667,
  "SCQR": -72.804444, "SCPI": -71.807778, "SCJS": -72.059444, "SCIQ": -71.897342, "SCAK": -71.577500, "SCKA": -71.896944, "SCHI": -72.033056, "SCNI": -72.156944,
  "SCLY": -73.233056, "SCNM": -73.383200, "SCIE": -73.062500, "SCDK": -72.982778, "SCIS": -73.508056, "SCHE": -71.896667, "SCIM": -73.868567, "SCLB": -73.628333,
  "SCGH": -72.138611, "SCGE": -72.425556, "SCBB": -72.503611, "SCDQ": -71.726111, "SCQK": -73.490000, "SCHM": -73.900833, "SCYB": -72.413753, "SCGS": -72.064361,
  "SCGO": -72.687672, "SCKO": -72.249167, "SCIN": -72.462914, "SCLK": -72.074167, "SCGY": -71.993611, "SCKC": -72.215278, "SCKB": -71.689722, "SCAI": -71.923056,
  "SCSU": -72.366667, "SCQP": -72.651667, "SCLS": -72.145833, "SCMC": -71.217722, "SCCU": -71.423889, "SCQY": -71.357361, "SCML": -71.812500, "SCTC": -72.637222,
  "SCKQ": -72.027222, "SCPC": -71.920833, "SCQC": -72.586944, "SCHF": -72.684722, "SCTR": -72.662500, "SCVO": -72.480278, "SCTO": -72.348611, "SCNH": -72.243889,
  "SCMF": -72.343333, "SCVI": -72.228333, "SCGF": -72.283611, "SCIF": -72.231389, "SCHK": -73.654444, "SCVV": -72.979444, "SCZB": -72.568056, "SCAQ": -72.029167,
  "SCLF": -72.236944, "SCPL": -72.661667, "SCCM": -72.082500, "SCPG": -72.358333, "SCKN": -71.720833, "SCBN": -72.661389, "SCUH": -72.759722, "SCKD": -72.684722,
  "SCRR": -72.776667, "SCYL": -72.413300, "SCVL": -73.241389, "SCVD": -73.086389, "SCAC": -73.797500, "SCST": -73.774444, "SCAY": -72.787778, "SCIK": -72.966667,
  "SCPN": -72.494836, "SCYO": -72.693611, "SCUI": -72.833333, "SCTN": -72.835000, "SCHT": -72.897500, "SCDH": -72.350556, "SCRH": -72.494444, "SCFS": -73.896667,
  "SCKM": -72.307500, "SCBT": -72.096111, "SCLD": -71.937739, "SCPB": -72.300278, "SCSR": -71.863889, "SCPQ": -73.715694, "SCEV": -73.351111, "SCFR": -73.064722,
  "SCFT": -71.850556, "SCHW": -72.690556, "SCRN": -72.453889, "SCCK": -72.721111, "SCIA": -73.209444, "SCVG": -72.488333, "SCRI": -71.911667, "SCJO": -73.060556,
  "SCOP": -73.128333, "SCAP": -71.805278, "SCTE": -73.093889, "SCPF": -72.917778, "SCOC": -72.659722, "SCNO": -72.880000, "SCJK": -72.368889, "SCRY": -72.943333,
  "SCDD": -72.515000, "SCPV": -72.946667, "SCPU": -72.013333, "SCPR": -73.168889, "SCQX": -73.473889, "SCQU": -74.115833, "SCON": -73.634444, "SCQW": -73.516944,
  "SCIB": -73.141944, "SCAH": -73.524722, "SCQE": -73.334167, "SCAS": -72.669722, "SCQO": -73.225556, "SCEX": -73.327778, "SCIH": -73.513333, "SCRF": -73.861667,
  "SCMK": -73.738889, "SCBA": -71.686944, "SCCC": -71.686389, "SCFC": -72.220000, "SCLO": -72.818333, "SCHH": -72.795761, "SCLJ": -72.413056, "SCOO": -73.096944,
  "SCPH": -72.593611, "SCPK": -72.698056, "SCHR": -72.587778, "SCEB": -71.991944, "SCCY": -72.105278, "SCVE": -71.851944, "SCEY": -72.327778, "SCOH": -72.564167,
  "SCMA": -72.951111, "SCSZ": -72.586667, "SCRE": -71.321667, "SCRC": -71.664722, "SCRU": -72.676944, "SCII": -71.949722, "SCNL": -72.146389, "SCCR": -73.532500,
  "SCRB": -73.142500, "SCTP": -73.299444, "SCIO": -72.793333, "SCPZ": -81.308056, "SCGC": -83.320833, "SCRM": -58.986667, "SCSS": -68.657778, "SCNY": -68.834708,
  "SCNT": -72.528611, "SCFM": -70.319167, "SCSB": -69.333729, "SCGZ": -67.626111, "SCCI": -70.853611, "SCID": -70.749389, "SCDW": -70.477222, "SCTH": -70.723889,
  "SCMI": -70.059722, "SCAZ": -68.936667, "SCBI": -68.809444, "SCPY": -72.337500, "SCGD": -72.419444, "SABE": -58.415833, "SAEZ": -58.535833, "SACO": -64.207778,
  "SAME": -68.792778, "SAZS": -71.157500, "SARI": -54.473333, "SASA": -65.486111, "SAZN": -68.155556, "SAWH": -68.295556, "SAWC": -72.053056, "SANT": -65.104722,
  "SAVC": -67.465278, "SASJ": -65.097778, "SAAR": -60.785000, "SAZY": -71.137222, "SARP": -55.970556, "SAZM": -57.573333, "SAVT": -65.270278, "SAZB": -62.169167,
  "SARE": -59.056111, "SADF": -58.591333, "SBGR": -46.473056, "SBSP": -46.656389, "SBGL": -43.250556, "SBBR": -47.918611, "SBCF": -43.971944, "SBKP": -47.134444,
  "SBRF": -34.922833, "SBSV": -38.322500, "SBPA": -51.171111, "SBRJ": -43.162500, "SBCT": -49.176167, "SBFZ": -38.532167, "SBFL": -48.552500, "SBBE": -48.478889,
  "SBGO": -49.221167, "SBVT": -40.286333, "SBEG": -60.050500, "SBMO": -35.791667, "SBCY": -56.117500, "SBPS": -39.083833, "SBFI": -54.485000, "SUMU": -56.028060,
  "SULS": -55.091670, "SUAA": -56.264720, "SUSO": -57.984170, "SUCM": -58.325280, "SURV": -55.473330, "SUTB": -55.923890, "SUPE": -54.919170, "SUCA": -57.766940,
  "SUAG": -56.510830, "SKBO": -74.146944, "SKRG": -75.423056, "SKCG": -75.512778, "SKCL": -76.381667, "SKSM": -74.230556, "SKBQ": -74.781667, "SKPE": -75.739444,
  "SKSP": -81.711389, "SKBG": -73.184722, "SKCC": -72.511667, "SPJC": -77.114333, "SPZO": -71.938833, "SPQU": -71.570833, "SPST": -76.373167, "SPQT": -73.308833,
  "SPUR": -80.616333, "SPHI": -79.828167, "SPRU": -79.108667, "SPCL": -74.574333, "SPJR": -78.489500, "SGAS": -57.516833, "SGES": -54.841833, "SGEN": -55.837222,
  "SLVR": -63.137833, "SLCB": -66.177167, "SLLP": -68.192167, "SLAL": -65.148000, "SLTJ": -64.703000, "SLTR": -64.918833, "SLUY": -66.858000, "SLCO": -68.783333,
  "SLOR": -67.075000, "SLRI": -66.072833, "SEQM": -78.358611, "SEGU": -79.883611, "SEGS": -90.265833, "SECU": -78.984444, "SEMT": -80.678611, "SEST": -89.617500,
  "SECO": -76.986667, "SECA": -79.371944, "SERO": -79.983833, "SENL": -76.869444
};

// Cambio de longitud de un PSV: diferencia entre el aeródromo más al oeste y el más al este de
// su ruta ("SCEL-SCIP-SCEL"). Los aeródromos que no están en la tabla no se consideran.
function cambioLongitudRuta(route) {
  const lons = String(route || "").toUpperCase().split(/[^A-Z0-9]+/)
    .map(c => DAN135_LONGITUD_AERODROMO[c]).filter(x => typeof x === "number");
  return lons.length > 1 ? Math.max(...lons) - Math.min(...lons) : 0;
}

// Minutos que se suman al descanso por el cambio de longitud: 45° → 2 h; 60° → 2 h 30; 75° → 3 h…
function descansoLongitudMin(grados) {
  if (!(grados >= DAN135.LONGITUD_UMBRAL_GRADOS)) return 0;
  return DAN135.LONGITUD_EXTRA_MIN + DAN135.LONGITUD_PASO_EXTRA_MIN * Math.floor((grados - DAN135.LONGITUD_UMBRAL_GRADOS) / DAN135.LONGITUD_PASO_GRADOS);
}

function calcRequiredRestBreakdown(psvMin, baseType = "BASE", route = "") {
  const hCeil = Math.max(7, Math.min(18, Math.ceil(psvMin / 60)));
  const tableH = DAN135.REST_TABLE[hCeil] || 10;
  const lonDeg = cambioLongitudRuta(route);
  const lonExtraMin = descansoLongitudMin(lonDeg);
  // Texto que se agrega a los mensajes solo cuando corresponde: " + 2h por longitud (51°)".
  const lonTxt = lonExtraMin > 0 ? ` + ${lonExtraMin % 60 ? (lonExtraMin / 60).toFixed(1) : lonExtraMin / 60}h por longitud (${Math.round(lonDeg)}°)` : "";
  const regRestMin = tableH * 60 + lonExtraMin;
  const transferToRestMin = DAN135.TRASLADO_HACIA_DESCANSO_MIN;   // 30 min
  const transferFromRestMin = DAN135.TRASLADO_DESDE_DESCANSO_MIN; // 30 min
  const totalUnavailableMin = regRestMin + transferToRestMin + transferFromRestMin; // tableH (+ longitud) + 60 min
  return {
    tableH,
    regRestMin,
    transferToRestMin,
    transferFromRestMin,
    totalUnavailableMin,
    baseType,
    lonDeg,
    lonExtraMin,
    lonTxt
  };
}

/* =========================================================================
   2. ALMACENAMIENTO LOCAL Y PARSER DE Progreso.json (CON DESPEGUES/ATERR.)
   ========================================================================= */
/* Lectura cacheada: renderDashboard evalúa 22 pilotos y cada evaluación
   volvía a parsear los mismos JSON del almacenamiento local. La caché se
   invalida en cada escritura, así que nunca sirve datos viejos. */
const storeCache = {};

function cachedParse(key, fallback) {
  if (!(key in storeCache)) {
    try {
      const raw = JSON.parse(localStorage.getItem(key));
      storeCache[key] = (raw === null || raw === undefined) ? fallback : raw;
    } catch { storeCache[key] = fallback; }
  }
  return storeCache[key];
}

function invalidateStore(key) {
  if (key) delete storeCache[key];
  else Object.keys(storeCache).forEach(k => delete storeCache[k]);
}

function persist(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  storeCache[key] = value;
}

function getFlights() { return cachedParse(KEYS.FLIGHTS, []); }

function saveFlights(list) { persist(KEYS.FLIGHTS, list); }

function getActivities() { return cachedParse(KEYS.ACTIVITIES, []); }

function saveActivities(list) { persist(KEYS.ACTIVITIES, list); }

function getOpsSettings() {
  const base = cachedParse(KEYS.OPS_SETTINGS, {});
  return { qualAlertDays: 30, ...(base && typeof base === "object" ? base : {}) };
}

function saveOpsSettings(obj) { persist(KEYS.OPS_SETTINGS, obj); }

function getBaseline90d() { return cachedParse(KEYS.BASELINE_90D, {}); }

function saveBaseline90dStore(obj) { persist(KEYS.BASELINE_90D, obj); }

function getConsecAuthList() { return cachedParse(KEYS.CONSEC_AUTH, []); }

function saveConsecAuthList(list) { persist(KEYS.CONSEC_AUTH, list); }

function buildDefaultQualsForPilot(pilot) {
  const today = cltParts(Date.now());
  const shiftMonthsISO = (m) => {
    const d = new Date(Date.UTC(today.year, today.month - 1 + m, today.day));
    return `${d.getUTCFullYear()}-${_pad2(d.getUTCMonth() + 1)}-${_pad2(d.getUTCDate())}`;
  };
  const addMonthsISO = (m) => shiftMonthsISO(m);
  const subMonthsISO = (m) => shiftMonthsISO(-m);
  const items = [
    { key: "MEDICO", label: "Examen Médico", category: "A", applies: true, examDate: subMonthsISO(4), expiryDate: addMonthsISO(8), notes: "Certificación Médica DGAC Clase 1" },
    { key: "IFR", label: "IFR", category: "A", applies: true, examDate: subMonthsISO(5), expiryDate: addMonthsISO(7), notes: "Habilitación Vuelo por Instrumentos" },
    { key: "INGLES", label: "Inglés Aeronáutico", category: "B", applies: true, examDate: subMonthsISO(12), expiryDate: addMonthsISO(24), notes: "Competencia Lingüística OACI" },
    { key: "IV", label: "IV", category: "B", applies: false, examDate: "", expiryDate: "", notes: "Instructor de Vuelo" },
    { key: "IVI", label: "IVI", category: "B", applies: false, examDate: "", expiryDate: "", notes: "Instructor de Vuelo Instrumental" },
    { key: "IE", label: "IE", category: "B", applies: false, examDate: "", expiryDate: "", notes: "Instructor Examinador / Inspector" }
  ];
  pilot.hab.forEach(mat => {
    items.push({
      key: `TR_${mat}`,
      label: mat === "PC-12" ? "Curso de PC-12" : `Type Rating ${mat}`,
      material: mat,
      category: "A",
      applies: true,
      examDate: subMonthsISO(3),
      expiryDate: addMonthsISO(9),
      notes: mat === "PC-12" ? "Curso de PC-12" : `Habilitación de Tipo ${mat}`
    });
  });
  items.push(
    { key: "MONO_TERRESTRE", label: "Monomotor terrestre", category: "B", applies: false, examDate: "", expiryDate: "", notes: "Habilitación de Clase" },
    { key: "MULTI_TERRESTRE", label: "Multimotor terrestre", category: "B", applies: false, examDate: "", expiryDate: "", notes: "Habilitación de Clase" }
  );
  return items;
}

// Objeto de habilitaciones ya revisado contra PILOTOS_DB. Cualquier otro (el
// que llega de Drive, el que dejó en caché otra lectura) se revisa antes de
// usarlo: así ningún piloto queda sin sus habilitaciones ni con Type Ratings
// de materiales que ya no vuela.
let _qualsRevisadas = null;

function getQualificationsStore() {
  let store = storeCache[KEYS.QUALIFICATIONS];
  if (store && store === _qualsRevisadas) return store;
  if (!store || typeof store !== "object" || Array.isArray(store)) {
    try { store = JSON.parse(localStorage.getItem(KEYS.QUALIFICATIONS)) || {}; } catch { store = {}; }
    if (typeof store !== "object" || Array.isArray(store)) store = {};
  }
  let changed = false;

  PILOTOS_DB.forEach(p => {
    if (!Array.isArray(store[p.ini]) || store[p.ini].length === 0) {
      store[p.ini] = pendientesFueraDelCodigo(p, buildDefaultQualsForPilot(p));
      changed = true;
      return;
    }
    // Falta un Type Rating de un material habilitado: se agrega.
    p.hab.forEach(mat => {
      const trKey = `TR_${mat}`;
      if (!store[p.ini].some(q => q.key === trKey)) {
        const def = buildDefaultQualsForPilot(p).find(q => q.key === trKey);
        if (def) { store[p.ini].push(pendientesFueraDelCodigo(p, [def])[0]); changed = true; }
      }
    });
    // Sobra un Type Rating de un material que el piloto ya no vuela: se retira,
    // porque si no seguia contando para el bloqueo por habilitación vencida.
    const antes = store[p.ini].length;
    store[p.ini] = store[p.ini].filter(q => !q.key || !q.key.startsWith("TR_") || p.hab.includes(q.material || q.key.slice(3)));
    if (store[p.ini].length !== antes) changed = true;
    // Habilitaciones de clase agregadas después: se suman al final, desmarcadas.
    ["MONO_TERRESTRE", "MULTI_TERRESTRE"].forEach(k => {
      if (!store[p.ini].some(q => q.key === k)) {
        const def = buildDefaultQualsForPilot(p).find(q => q.key === k);
        if (def) { store[p.ini].push(def); changed = true; }
      }
    });
    // El PC-12 no tiene Type Rating: se conserva la clave TR_PC-12 (y con ella
    // sus fechas y el bloqueo del material) y solo cambia el nombre visible.
    store[p.ini].forEach(q => {
      if (q.key === "TR_PC-12" && q.label !== "Curso de PC-12") { q.label = "Curso de PC-12"; changed = true; }
    });
  });

  if (changed) localStorage.setItem(KEYS.QUALIFICATIONS, JSON.stringify(store));
  storeCache[KEYS.QUALIFICATIONS] = store;
  _qualsRevisadas = store;
  return store;
}

function saveQualificationsStore(store) { persist(KEYS.QUALIFICATIONS, store); }

function unwrapVal(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object" && "value" in v) return v.value !== null && v.value !== undefined ? String(v.value).trim() : "";
  if (typeof v === "object") return "";
  return String(v).trim();
}

function pickField(obj, exactKeys, regexFallback) {
  if (!obj || typeof obj !== "object") return "";
  const keys = Object.keys(obj);
  for (const candidate of exactKeys) {
    const foundKey = keys.find(k => k.toLowerCase() === candidate.toLowerCase());
    if (foundKey) {
      const val = unwrapVal(obj[foundKey]);
      if (val !== "") return val;
    }
  }
  if (regexFallback) {
    const foundRegexKey = keys.find(k => regexFallback.test(k) && unwrapVal(obj[k]) !== "");
    if (foundRegexKey) return unwrapVal(obj[foundRegexKey]);
  }
  return "";
}

function extractLegList(raw) {
  if (Array.isArray(raw.legData) && raw.legData.length > 0 && typeof raw.legData[0] === "object") return raw.legData;
  if (raw.legData && typeof raw.legData === "object" && !Array.isArray(raw.legData)) {
    const orderedKeys = Object.keys(raw.legData).sort((a, b) => Number(a) - Number(b));
    const vals = orderedKeys.map(k => raw.legData[k]).filter(v => v && typeof v === "object");
    if (vals.length > 0) return vals;
  }
  if (Array.isArray(raw.legs) && raw.legs.length > 0 && typeof raw.legs[0] === "object") return raw.legs;
  if (raw.legs && typeof raw.legs === "object" && !Array.isArray(raw.legs)) {
    const vals = Object.values(raw.legs).filter(v => v && typeof v === "object");
    if (vals.length > 0) return vals;
  }
  return [];
}

function parseEfbProgressJson(raw, folderPovHint = "", driveFolderUrl = "") {
  if (!raw || typeof raw !== "object") return [];
  const g = (raw.globals && typeof raw.globals === "object") ? raw.globals : {};
  const plan = (raw.planificacion && typeof raw.planificacion === "object") ? raw.planificacion : {};
  const src = { ...raw, ...g };

  if (plan.estado_ciclo === "CANCELADO") return [];

  let pov = pickField(src, ["m_pov", "pov", "povNumber", "numeroPov", "nroPov"], /pov/i);
  if (!pov && plan.pov_id) pov = String(plan.pov_id);
  if (!pov && folderPovHint) pov = folderPovHint;
  if (!pov) pov = "SIN-POV";

  const matRaw = pickField(src, ["m_matricula", "matricula", "mat", "aircraft", "avion"], /matric|aircraft|avion/i).toUpperCase() || "XXX";
  const aircraft = matRaw.startsWith("CC-") ? matRaw : `CC-${matRaw}`;
  const rawMaterial = pickField(src, ["m_material", "material"], /material/i);
  const material = normalizeMaterialCode(rawMaterial, aircraft);

  const capRaw = pickField(src, ["m_pic_ini", "capitan", "cap", "pic", "comandante"], /(m_pic|cap|pic|comandante)/i);
  const foRaw = pickField(src, ["m_sic_ini", "fo", "sic", "copiloto"], /(m_sic_ini|m_fo|fo|sic|copiloto)/i);
  const fo2Raw = pickField(src, ["m_sic2_ini", "fo2", "sic2", "refuerzo"], /(sic2|fo2|refuerz)/i);

  const picIni = resolvePilotIni(capRaw);
  const sicIni = resolvePilotIni(foRaw);
  const refIni = resolvePilotIni(fo2Raw);
  const crew = Array.from(new Set([picIni, sicIni, refIni].filter(Boolean)));
  if (crew.length === 0) return [];

  const rawFecha = pickField(src, ["m_fecha_gen", "fecha", "fechaInicial", "fechaVuelo", "date"], /fecha|date/i);
  const baseDate = normalizeDateToISO(rawFecha);
  const rawLegs = extractLegList(raw);
  const planTramos = Array.isArray(plan.tramos_planificados) ? plan.tramos_planificados : [];

  const explicitClosed = g.vuelo_cerrado === true || raw.vuelo_cerrado === true;
  const byDate = {};

  rawLegs.forEach((t, idx) => {
    const legFecha = pickField(t, ["fecha", "date"], /_fecha$|fecha|date/i);
    const d = normalizeDateToISO(legFecha || baseDate);
    if (!byDate[d]) byDate[d] = [];

    const pTramo = planTramos[idx] || {};
    const bOut = parseHHMMToMin(pickField(t, ["blockOut", "out"], /time_out|block.*out|^out$|calzos.*sal|etd/i) || pTramo.etd_utc);
    const aOff = parseHHMMToMin(pickField(t, ["airOff", "off"], /time_off|air.*off|^off$|desp/i));
    const aOn = parseHHMMToMin(pickField(t, ["airOn", "on"], /time_on|air.*on|^on$|aterr/i));
    const bInPiloto = pickField(t, ["blockIn", "in"], /time_in|block.*in|^in$|calzos.*lleg|eta/i);
    const bIn = parseHHMMToMin(bInPiloto || pTramo.eta_utc);
    const origen = pickField(t, ["origen", "from", "dep"], /_desde$|origen|^from$|^dep$/i) || pTramo.origen || "SCEL";
    const destino = pickField(t, ["destino", "to", "arr"], /_dest$|dest|^to$|^arr$/i) || pTramo.destino || "SCEL";
    const pfRaw = pickField(t, ["pf", "pilotFlying", "desp_ini"], /_pf$|^pf$|pilotflying/i);

    const blockMin = (bOut !== null && bIn !== null) ? (bIn - bOut + 1440) % 1440 : 0;
    const hasTakeoff = aOff !== null || (explicitClosed && bOut !== null && blockMin > 0);
    const hasLanding = aOn !== null || (explicitClosed && bIn !== null && blockMin > 0);
    const takeoffMin = aOff !== null ? aOff : bOut;
    const landingMin = aOn !== null ? aOn : bIn;

    // Inicio de servicio que ingresa el piloto en el primer tramo de cada día, del día 2 en adelante (EFB 2.48).
    // Posterior a la salida solo vale si es de la noche anterior (23:30Z para salir 00:30Z).
    const dutyDiaTxt = pickField(t, [], /_duty_start$/i), salida = bOut ?? aOff;
    let dutyDia = /^\d\d:\d\d$/.test(dutyDiaTxt) ? parseHHMMToMin(dutyDiaTxt) : null;
    if (dutyDia !== null && salida !== null && dutyDia > salida && dutyDia - salida < 720) dutyDia = null;

    byDate[d].push({
      date: d, bOut, aOff, aOn, bIn, blockMin, origen, destino,
      hasTakeoff, hasLanding, takeoffMin, landingMin,
      pfIni: resolvePilotIni(pfRaw),
      dutyDia,
      etaPlan: !bInPiloto // calzos sin dato del piloto: es la ETA planificada
    });
  });

  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) dates.push(baseDate);

  const dutyIniRaw = pickField(src, ["duty_start", "dutyInicio", "inicioDuty", "dutyStart", "psvInicio"], /duty_start|duty.*ini|ini.*duty|psv.*ini|dutystart/i);
  const dutyFinRaw = pickField(src, ["duty_end", "dutyFin", "finDuty", "terminoDuty", "dutyEnd", "psvFin"], /duty_end|duty.*fin|fin.*duty|term.*duty|psv.*fin|dutyend/i);
  const hasEfbData = g.haSidoGuardado === true;

  return dates.map((d, idx) => {
    const legs = byDate[d] || [];
    let startMin = idx === 0 ? parseHHMMToMin(dutyIniRaw) : (legs[0]?.dutyDia ?? null);
    if (startMin === null && legs[0]?.bOut !== null && legs[0]?.bOut !== undefined) startMin = (legs[0].bOut - 45 + 1440) % 1440;
    if (startMin === null && legs[0]?.aOff !== null && legs[0]?.aOff !== undefined) startMin = (legs[0].aOff - 60 + 1440) % 1440;
    // Sin jornada declarada y sin ningun horario en los tramos no hay nada que
    // registrar. Antes se fabricaba un PSV de 6 h desde la hora de sincronizacion,
    // que bloqueaba a la tripulacion por un vuelo que no ocurrio.
    if (startMin === null) return null;

    const lastLeg = legs[legs.length - 1];
    const parsedDutyEnd = idx === 0 ? parseHHMMToMin(dutyFinRaw) : null;
    const isClosed = explicitClosed || parsedDutyEnd !== null;

    let endMin = parsedDutyEnd;
    // Fin del PSV: 30 min tras calzos; con la ETA planificada (aún sin datos del piloto), ETA + 15 + 30 min.
    if (endMin === null && lastLeg?.bIn !== null && lastLeg?.bIn !== undefined) endMin = (lastLeg.bIn + (lastLeg.etaPlan ? 15 + 30 : 30)) % 1440;
    if (endMin === null && lastLeg?.bOut !== null && lastLeg?.bOut !== undefined) endMin = (lastLeg.bOut + 180) % 1440;
    if (endMin === null) endMin = (startMin + 360) % 1440;

    let startMs = new Date(`${d}T${formatHHMM(startMin)}:00Z`).getTime();
    // La presentación es siempre anterior al primer calzos fuera / despegue. Si la
    // hora quedó mayor (p. ej. presentación 23:30Z para despegar 00:30Z), es del día anterior.
    const primeraHora = legs[0] ? (legs[0].bOut ?? legs[0].aOff ?? null) : null;
    if (primeraHora !== null && startMin > primeraHora) startMs -= 86400000;
    let endMs = new Date(`${d}T${formatHHMM(endMin)}:00Z`).getTime();
    if (isNaN(startMs) || isNaN(endMs)) return null;
    if (endMs <= startMs) endMs += 86400000;

    const psvMin = Math.round((endMs - startMs) / 60000);
    const blockMin = legs.reduce((s, l) => s + l.blockMin, 0);
    const lastDest = (lastLeg?.destino || "SCEL").toUpperCase();
    const baseType = lastDest === "SCEL" ? "BASE" : "POSTA";
    const routeStr = legs.length > 0 ? [legs[0].origen, ...legs.map(l => l.destino)].filter(Boolean).join("-") : "SCEL-SCEL";

    const legEvents = legs.map(l => {
      const toMs = (l.hasTakeoff && l.takeoffMin !== null) ? new Date(`${d}T${formatHHMM(l.takeoffMin)}:00Z`).getTime() : null;
      let ldMs = (l.hasLanding && l.landingMin !== null) ? new Date(`${d}T${formatHHMM(l.landingMin)}:00Z`).getTime() : null;
      if (toMs && ldMs && ldMs < toMs) ldMs += 86400000;
      return {
        hasTakeoff: l.hasTakeoff,
        hasLanding: l.hasLanding,
        takeoffMs: toMs,
        landingMs: ldMs,
        pfIni: l.pfIni || "",
        // Airtime real del tramo (despegue a aterrizaje). Sin ambos horarios queda en null.
        airMin: (l.aOff !== null && l.aOn !== null) ? (l.aOn - l.aOff + 1440) % 1440 : null
      };
    });

    return {
      id: `${pov}_${d}`,
      pov,
      date: d,
      material,
      aircraft,
      route: routeStr,
      picIni,
      sicIni,
      refIni,
      crew,
      legEvents,
      isClosed,
      hasEfbData,
      planState: plan.estado_ciclo || (isClosed ? "COMPLETADO" : "EN EJECUCIÓN"),
      driveFolderUrl,
      startMs,
      endMs,
      psvMin,
      blockMin,
      baseType,
      source: "DRIVE"
    };
  }).filter(Boolean);
}

function upsertFlights(newEntries, replaceDrive = false) {
  const existing = replaceDrive ? getFlights().filter(f => f.source !== "DRIVE") : getFlights();
  const map = new Map(existing.map(f => [f.id, f]));
  newEntries.forEach(e => {
    if (e && !isNaN(e.startMs) && !isNaN(e.endMs)) map.set(e.id, e);
  });
  saveFlights(Array.from(map.values()).sort((a, b) => a.startMs - b.startMs));
}

// Recorre TODAS las paginas de un listado de Drive: sin tope de archivos.
async function driveListAll(headers, queryEnc, fieldsFiles) {
  const out = [];
  let pageToken = "";
  let guard = 0;
  do {
    const url = `https://www.googleapis.com/drive/v3/files?q=${queryEnc}`
      + `&fields=nextPageToken,files(${fieldsFiles})&pageSize=1000`
      + `&supportsAllDrives=true&includeItemsFromAllDrives=true`
      + (pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "");
    const res = await fetch(url, { headers });
    if (res.status === 401) { const e = new Error("401"); e.status = 401; throw e; }
    if (!res.ok) throw new Error(`HTTP ${res.status} al consultar Google Drive`);
    const data = await res.json();
    out.push(...(data.files || []));
    pageToken = data.nextPageToken || "";
    guard++;
  } while (pageToken && guard < 500);
  return out;
}

/* =========================================================================
   4. MÓDULO ENTRENAMIENTO RECIENTE (DESPEGUES Y ATERRIZAJES EN 90 DÍAS)
   ========================================================================= */
function evaluateRecentExperience90d(pilot, evalMs, allFlights) {
  const pilotIniUpper = pilot.ini.toUpperCase();
  const baselines = getBaseline90d()[pilot.ini] || {};
  const need = DAN135.RECENT_EXP_MIN_EVENTS;
  const windowStartMs = evalMs - DAN135.RECENT_EXP_LIMIT_DAYS * 86400000;
  const perMaterial = {};

  pilot.hab.forEach(mat => {
    const normMat = normalizeMaterialCode(mat);
    const base = baselines[normMat] || {};
    const takeoffs = [];
    const landings = [];

    // La fecha base historica representa a un piloto que en ese dia YA cumplia
    // la experiencia reciente, asi que aporta los 3 eventos de una vez.
    if (base.takeoffDate) {
      const bMs = cltToMs(base.takeoffDate, "12:00");
      for (let i = 0; i < need; i++) takeoffs.push({ ms: bMs, source: "Base Histórica" });
    }
    if (base.landingDate) {
      const bMs = cltToMs(base.landingDate, "12:00");
      for (let i = 0; i < need; i++) landings.push({ ms: bMs, source: "Base Histórica" });
    }

    allFlights.forEach(f => {
      const fMat = normalizeMaterialCode(f.material, f.aircraft);
      if (fMat !== normMat) return;
      if (!Array.isArray(f.crew) || !f.crew.some(c => c.toUpperCase() === pilotIniUpper)) return;

      if (Array.isArray(f.legEvents) && f.legEvents.length > 0) {
        f.legEvents.forEach(ev => {
          // El credito del tramo va a quien figura como PF. Si el tramo no trae
          // PF registrado (datos antiguos) se le atribuye al comandante.
          // PF compartido ("FG/AC"): despegue al primero y aterrizaje al ultimo, como el EFB.
          const pfTramo = (ev.pfIni || "").toUpperCase();
          const pfs = pfTramo.includes("/")
            ? pfTramo.split("/").map(q => resolvePilotIni(q).toUpperCase()).filter(Boolean)
            : [pfTramo || (f.picIni || "").toUpperCase()];
          if (pfs[0] === pilotIniUpper && ev.hasTakeoff && ev.takeoffMs && ev.takeoffMs <= evalMs) takeoffs.push({ ms: ev.takeoffMs, source: `POV ${f.pov}` });
          if (pfs[pfs.length - 1] === pilotIniUpper && ev.hasLanding && ev.landingMs && ev.landingMs <= evalMs) landings.push({ ms: ev.landingMs, source: `POV ${f.pov}` });
        });
      } else if (f.startMs <= evalMs && (f.picIni || "").toUpperCase() === pilotIniUpper) {
        takeoffs.push({ ms: f.startMs, source: `POV ${f.pov}` });
        if (f.endMs <= evalMs) landings.push({ ms: f.endMs, source: `POV ${f.pov}` });
      }
    });

    const desc = (arr) => arr.slice().sort((x, y) => y.ms - x.ms);
    const toAll = desc(takeoffs), ldAll = desc(landings);
    const toWin = toAll.filter(e => e.ms > windowStartMs);
    const ldWin = ldAll.filter(e => e.ms > windowStartMs);

    const lastTakeoffMs = toAll.length ? toAll[0].ms : null;
    const lastLandingMs = ldAll.length ? ldAll[0].ms : null;
    const takeoffSource = toAll.length ? toAll[0].source : "";
    const landingSource = ldAll.length ? ldAll[0].source : "";
    const daysSinceTakeoff = lastTakeoffMs ? Math.max(0, Math.floor((evalMs - lastTakeoffMs) / 86400000)) : null;
    const daysSinceLanding = lastLandingMs ? Math.max(0, Math.floor((evalMs - lastLandingMs) / 86400000)) : null;

    let status, statusLabel, isValid, expiryMs = null, daysToExpiry = null;

    if (toWin.length >= need && ldWin.length >= need) {
      // Los 3 eventos mas nuevos marcan la vigencia; el mas antiguo de esos tres
      // marca el vencimiento, al salir de la ventana de 90 dias. Se toma el que
      // venza primero entre despegues y aterrizajes.
      expiryMs = Math.min(toWin[need - 1].ms, ldWin[need - 1].ms) + DAN135.RECENT_EXP_LIMIT_DAYS * 86400000;
      daysToExpiry = Math.floor((expiryMs - evalMs) / 86400000);
      isValid = true;
      if (daysToExpiry > DAN135.RECENT_EXP_WARN_REM_DAYS) {
        status = "GREEN";
        statusLabel = `VIGENTE (${daysToExpiry}d)`;
      } else {
        status = "YELLOW";
        statusLabel = `PRÓX. VENCER (${Math.max(0, daysToExpiry)}d)`;
      }
    } else {
      status = "RED";
      isValid = false;
      statusLabel = (toWin.length === 0 && ldWin.length === 0)
        ? "SIN REGISTRO (90d)"
        : `INCOMPLETO (${toWin.length}/${need} desp · ${ldWin.length}/${need} aterr)`;
    }

    perMaterial[mat] = {
      material: mat,
      takeoffCount: toWin.length,
      landingCount: ldWin.length,
      needed: need,
      lastTakeoffMs,
      lastLandingMs,
      takeoffSource,
      landingSource,
      daysSinceTakeoff,
      daysSinceLanding,
      expiryMs,
      daysToExpiry,
      status,
      statusLabel,
      isValid
    };
  });

  const entries = Object.values(perMaterial);
  const redMaterials = entries.filter(x => x.status === "RED").map(x => x.material);
  const yellowMaterials = entries.filter(x => x.status === "YELLOW").map(x => x.material);
  const validMaterials = entries.filter(x => x.isValid).map(x => x.material);

  return {
    perMaterial,
    entries,
    redMaterials,
    yellowMaterials,
    validMaterials,
    allMaterialsExpired: entries.length > 0 && validMaterials.length === 0
  };
}

/* =========================================================================
   5. MÓDULO HABILITACIONES Y VENCIMIENTOS (CLASE A BLOQUEO / CLASE B FUNC.)
   ========================================================================= */
// Habilitación PENDIENTE (piloto o material agregado desde Tripulaciones, sin fechas cargadas):
// bloquea igual que una vencida, pero los textos dicen «pendiente».
function habPendiente(q) { return !!(q && q.pendiente && !q.expiryDate); }

function evaluatePilotQualifications(pilot, evalMs) {
  const store = getQualificationsStore();
  const list = store[pilot.ini] || [];
  const thresholdDays = getOpsSettings().qualAlertDays || 30;
  const evalDayStart = isoDateStartMs(msToLocalISODate(evalMs));

  const evaluatedItems = list.map(item => {
    if (!item.applies || !item.expiryDate) {
      // Piloto o material agregado desde la pestaña Tripulaciones: bloquea hasta que se carguen sus fechas.
      if (item.applies && item.pendiente) return { ...item, daysRemaining: null, state: "EXPIRED", stateLabel: "PENDIENTE (SIN FECHAS)" };
      return { ...item, daysRemaining: null, state: "NA", stateLabel: item.applies ? "SIN FECHA" : "NO POSEE / N/A" };
    }
    const expMs = isoDateStartMs(item.expiryDate);
    const daysRemaining = Math.floor((expMs - evalDayStart) / 86400000);
    let state = "OK";
    let stateLabel = `VIGENTE (${daysRemaining}d)`;
    if (daysRemaining < 0) {
      state = "EXPIRED";
      stateLabel = `VENCIDA (hace ${Math.abs(daysRemaining)}d)`;
    } else if (daysRemaining <= thresholdDays) {
      state = "WARN";
      stateLabel = `POR VENCER (${daysRemaining}d)`;
    }
    return { ...item, daysRemaining, state, stateLabel };
  });

  const expiredClassAGlobal = evaluatedItems.filter(q => q.applies && q.category === "A" && !q.key.startsWith("TR_") && q.state === "EXPIRED");
  const expiredTypeRatings = evaluatedItems.filter(q => q.applies && q.key.startsWith("TR_") && q.state === "EXPIRED");
  const expiredClassB = evaluatedItems.filter(q => q.applies && q.category === "B" && q.state === "EXPIRED");
  const upcomingExpirations = evaluatedItems.filter(q => q.applies && q.state === "WARN");

  const functionalRestrictions = expiredClassB.map(q => {
    if (q.key === "IV") return "No puede ejercer como Instructor de Vuelo (IV)";
    if (q.key === "IVI") return "No puede ejercer como Instructor Instrumental (IVI / SIM)";
    if (q.key === "IE") return "No puede actuar como Examinador / Inspector (IE)";
    if (q.key === "INGLES") return `Restringido a vuelos nacionales (Inglés OACI ${habPendiente(q) ? "pendiente" : "vencido"})`;
    return `${q.label} ${habPendiente(q) ? "pendiente" : "vencida"}`;
  });

  return {
    items: evaluatedItems,
    expiredClassAGlobal,
    expiredTypeRatings,
    expiredTypeRatingMaterials: expiredTypeRatings.map(q => q.material),
    expiredClassB,
    upcomingExpirations,
    functionalRestrictions,
    hasGlobalHardBlock: expiredClassAGlobal.length > 0
  };
}

/* =========================================================================
   6. MÓDULO JORNADAS CONSECUTIVAS Y DESCANSO (LEY 20.321 — ART. 152 TER H)
   ========================================================================= */
function isServiceActivityType(typeStr) {
  return (
    typeStr === "Simulador / Instrucción" ||
    typeStr === "Curso o Capacitación" ||
    (typeStr && typeStr.includes("Externo"))
  );
}

function hasConsecDay6Auth(pilotIni, seqStartDate) {
  const list = getConsecAuthList();
  return list.find(a => a.pilotIni === pilotIni && a.seqStartDate === seqStartDate) || null;
}

function evaluateConsecutiveDuty(pilot, evalMs, allFlights, allActs) {
  const evalDateISO = msToLocalISODate(evalMs);
  const pilotIniUpper = pilot.ini.toUpperCase();
  const serviceDatesSet = new Set();
  // Dias de servicio completo: un dia marcado SOLO por actividades a tiempo
  // parcial no entra aqui, y por eso no interrumpe un descanso obligatorio.
  const fullServiceDatesSet = new Set();

  // 1. Días con vuelo / PSV (Art. 152 ter A c) — un vuelo nunca es parcial
  allFlights.forEach(f => {
    if (!Array.isArray(f.crew) || !f.crew.some(c => c.toUpperCase() === pilotIniUpper)) return;
    const startISO = msToLocalISODate(f.startMs);
    const endISO = msToLocalISODate(Math.max(f.startMs, f.endMs - 60000));
    let cur = startISO;
    let guard = 0;
    while (cur <= endISO && guard < 20) {
      serviceDatesSet.add(cur);
      fullServiceDatesSet.add(cur);
      cur = addDaysToISODate(cur, 1);
      guard++;
    }
  });

  // 1b. Vuelo con pernoctes (varios PSV del mismo POV y del mismo origen, Drive o Planificación):
  // todos los días entre el primer y el último PSV son de servicio, se vuele o no ese día.
  const rangoPorPov = {};
  allFlights.forEach(f => {
    if (!Array.isArray(f.crew) || !f.crew.some(c => c.toUpperCase() === pilotIniUpper)) return;
    const pov = String(f.pov || "");
    if (!pov || pov === "SIN-POV" || isNaN(f.startMs) || isNaN(f.endMs)) return;
    const clave = `${f.source || ""}|${pov}`;
    const r = rangoPorPov[clave];
    if (!r) rangoPorPov[clave] = { ini: f.startMs, fin: f.endMs, n: 1 };
    else { r.ini = Math.min(r.ini, f.startMs); r.fin = Math.max(r.fin, f.endMs); r.n++; }
  });
  Object.values(rangoPorPov).forEach(r => {
    if (r.n < 2) return; // un solo PSV: sus días ya quedaron marcados arriba
    const endISO = msToLocalISODate(Math.max(r.ini, r.fin - 60000));
    let cur = msToLocalISODate(r.ini);
    if (addDaysToISODate(cur, 20) <= endISO) return; // más de 20 días: no es un mismo viaje
    while (cur <= endISO) {
      serviceDatesSet.add(cur);
      fullServiceDatesSet.add(cur);
      cur = addDaysToISODate(cur, 1);
    }
  });

  // 2. Días con simulador, instrucción o servicio en tierra asignado (Art. 152 ter A c y d)
  allActs.forEach(a => {
    if (!a.pilotIni || a.pilotIni.toUpperCase() !== pilotIniUpper) return;
    if (!isServiceActivityType(a.type)) return;
    const startISO = msToLocalISODate(a.startMs);
    const endISO = msToLocalISODate(Math.max(a.startMs, a.endMs - 60000));
    let cur = startISO;
    let guard = 0;
    while (cur <= endISO && guard < 20) {
      serviceDatesSet.add(cur);
      if (!a.partTime) fullServiceDatesSet.add(cur);
      cur = addDaysToISODate(cur, 1);
      guard++;
    }
  });

  // Simulación cronológica día a día desde 45 días atrás hasta evalDateISO
  const scanStartISO = addDaysToISODate(evalDateISO, -45);
  let cursor = scanStartISO;

  let activeStreak = 0;
  let seqStartDate = null;
  let lastServiceDate = null;
  let restBlockType = null; // null | "REST_5X2" | "REST_INT_6_9" | "REST_10D"
  let restRequiredDays = 0;
  let restStartDate = null;
  let restDaysCompleted = 0;
  let restFromStreak = 0;   // cuantos dias de servicio gatillaron el descanso

  while (cursor <= evalDateISO) {
    const workedToday = serviceDatesSet.has(cursor);
    const partTimeToday = workedToday && !fullServiceDatesSet.has(cursor);

    if (workedToday && partTimeToday && restBlockType !== null) {
      // Actividad a tiempo parcial durante un descanso obligatorio: el piloto
      // puede elegir tomarla, asi que no reinicia el contador ni interrumpe el
      // descanso. El dia sigue sumando como dia de descanso cumplido.
      restDaysCompleted += 1;
      if (restDaysCompleted > restRequiredDays) {
        restBlockType = null;
        restRequiredDays = 0;
        restStartDate = null;
        restDaysCompleted = 0;
        seqStartDate = null;
      }
    } else if (workedToday) {
      if (activeStreak === 0) {
        seqStartDate = cursor;
      }
      activeStreak += 1;
      lastServiceDate = cursor;
      restBlockType = null;
      restRequiredDays = 0;
      restStartDate = null;
      restDaysCompleted = 0;
    } else {
      // Día sin actividad de servicio
      if (activeStreak > 0) {
        // Se acaba de interrumpir/finalizar la racha en este día
        if (activeStreak >= 10) {
          restStartDate = cursor;
          restDaysCompleted = 1;
          restFromStreak = activeStreak;
          restBlockType = "REST_10D";
          restRequiredDays = 4; // 4 días consecutivos tras 10 días (Art. 152 ter H)
        } else if (activeStreak >= 6 && activeStreak <= 9) {
          restStartDate = cursor;
          restDaysCompleted = 1;
          restFromStreak = activeStreak;
          restBlockType = "REST_INT_6_9";
          restRequiredDays = 3; // 3 días consecutivos por interrupción entre días 6 y 9
        } else if (activeStreak === 5) {
          restStartDate = cursor;
          restDaysCompleted = 1;
          restFromStreak = activeStreak;
          restBlockType = "REST_5X2";
          restRequiredDays = 2; // 2 días consecutivos al completar el ciclo 5x2
        } else {
          // Racha de 1 a 4 días: no completó el ciclo 5x2, así que no genera
          // descanso obligatorio. El contador simplemente se reinicia.
          restBlockType = null;
          restRequiredDays = 0;
          restStartDate = null;
          restDaysCompleted = 0;
          seqStartDate = null;
        }
        activeStreak = 0;
      } else if (restBlockType !== null) {
        restDaysCompleted += 1;
        if (restDaysCompleted > restRequiredDays) {
          // Descanso completado antes de hoy: contador reiniciado
          restBlockType = null;
          restRequiredDays = 0;
          restStartDate = null;
          restDaysCompleted = 0;
          seqStartDate = null;
        }
      }
    }
    cursor = addDaysToISODate(cursor, 1);
  }

  // Evaluar si el día 10 se completó hoy mismo (workedToday en evalDateISO y activeStreak === 10)
  const workedEvalDay = serviceDatesSet.has(evalDateISO);
  const authRecord = seqStartDate ? hasConsecDay6Auth(pilot.ini, seqStartDate) : null;

  let state = "GREEN_5X2"; // GREEN_5X2 | YELLOW_DAY5 | GREEN_EXCEP | BLOCK_REST_2D | BLOCK_REST_3D | BLOCK_REST_4D | BLOCK_MAX_10D
  let badgeText = "0 días · Disponible";
  let badgeClass = "st-ok";
  let regimeLabel = "Esquema Normal 5x2";
  let nextRestRequiredText = "2 días al completar ≤5d";
  let restProgressText = "Sin descanso pendiente";
  let isBlocked = false;
  let blockEndMs = 0;
  let blockReason = "";
  let needsDay6Confirm = false;

  if (restBlockType !== null && restDaysCompleted <= restRequiredDays) {
    isBlocked = true;
    const releaseISO = addDaysToISODate(restStartDate, restRequiredDays);
    blockEndMs = isoDateStartMs(releaseISO);
    const remDays = restRequiredDays - restDaysCompleted + 1;

    if (restBlockType === "REST_10D") {
      state = "BLOCK_REST_4D";
      badgeText = `DESC. OBLIG. 4d (${restDaysCompleted}/${restRequiredDays})`;
      badgeClass = "st-alert";
      regimeLabel = "Post-10 Días Consecutivos (Art. 152 ter H)";
      nextRestRequiredText = "4 días consecutivos";
      restProgressText = `Cumplidos: ${restDaysCompleted - 1}d · Pendientes: ${remDays}d`;
      blockReason = `Bloqueo obligatorio de 4 días consecutivos tras alcanzar 10 días de servicio (libera ${releaseISO}).`;
    } else if (restBlockType === "REST_INT_6_9") {
      state = "BLOCK_REST_3D";
      badgeText = `DESC. INTERR. 3d (${restDaysCompleted}/${restRequiredDays})`;
      badgeClass = "st-alert";
      regimeLabel = "Interrupción Secuencia 6–9d (Ref. Art. 152 ter H)";
      nextRestRequiredText = "3 días consecutivos";
      restProgressText = `Cumplidos: ${restDaysCompleted - 1}d · Pendientes: ${remDays}d`;
      blockReason = `Secuencia interrumpida entre días 6 y 9: bloqueo obligatorio de 3 días consecutivos (libera ${releaseISO}).`;
    } else {
      state = "BLOCK_REST_2D";
      badgeText = `DESCANSO 5x2 (${restDaysCompleted}/${restRequiredDays})`;
      badgeClass = "st-rest";
      regimeLabel = "Descanso Semanal 5x2 (Art. 152 ter H)";
      nextRestRequiredText = "2 días consecutivos";
      restProgressText = `Cumplidos: ${restDaysCompleted - 1}d · Pendientes: ${remDays}d`;
      blockReason = `Descanso mínimo de 2 días tras secuencia ≤5 días (libera ${releaseISO}).`;
    }
  } else if (activeStreak >= 10) {
    isBlocked = true;
    state = "BLOCK_MAX_10D";
    const firstRestISO = workedEvalDay ? addDaysToISODate(evalDateISO, 1) : evalDateISO;
    const releaseISO = addDaysToISODate(firstRestISO, 4);
    blockEndMs = isoDateStartMs(releaseISO);
    badgeText = `DÍA ${activeStreak}/10 · TOPE LEGAL`;
    badgeClass = "st-alert";
    regimeLabel = "Tope Legal 10d Alcanzado (Art. 152 ter H)";
    nextRestRequiredText = "4 días consecutivos obligatorios";
    restProgressText = "0/4 días cumplidos (inicia mañana)";
    blockReason = `Completó 10 días consecutivos (máximo legal Art. 152 ter H). Prohibido programar día 11; requiere 4 días de descanso (libera ${releaseISO}).`;
  } else if (activeStreak >= 6 && activeStreak <= 9) {
    state = "GREEN_EXCEP";
    badgeText = `DÍA ${activeStreak}/10 · EXCEP. AUT.`;
    badgeClass = "st-ok";
    regimeLabel = authRecord
      ? `Régimen Excepcional 6–10d Autorizado (${authRecord.authorizedBy || "Ops"})`
      : "Régimen Excepcional 6–10d Activo";
    nextRestRequiredText = "4d (si llega a 10d) / 3d (si interrumpe 6–9d)";
    restProgressText = `En servicio (${10 - activeStreak}d disp. hasta tope 10d)`;
  } else if (activeStreak === 5) {
    state = "YELLOW_DAY5";
    needsDay6Confirm = !authRecord;
    badgeText = authRecord ? "DÍA 5/10 · 6° DÍA AUT." : "DÍA 5/5 · ALERTA 6° DÍA";
    badgeClass = authRecord ? "st-ok" : "st-warn";
    regimeLabel = authRecord
      ? `6° Día Pre-Autorizado (${authRecord.authorizedBy || "Ops"})`
      : "Límite Esquema 5x2 (Bloqueo Preventivo 6° Día)";
    nextRestRequiredText = "2 días (si descansa ahora) / Req. confirmación para 6° día";
    restProgressText = "5 días completados";
  } else if (activeStreak > 0) {
    state = "GREEN_5X2";
    badgeText = `DÍA ${activeStreak}/5 · VERDE`;
    badgeClass = "st-ok";
    regimeLabel = "Esquema Normal 5x2";
    nextRestRequiredText = "2 días al completar ≤5d";
    restProgressText = `Día ${activeStreak} de 5`;
  }

  return {
    activeStreak,
    restFromStreak,
    seqStartDate,
    lastServiceDate,
    state,
    badgeText,
    badgeClass,
    regimeLabel,
    nextRestRequiredText,
    restProgressText,
    isBlocked,
    blockEndMs,
    blockReason,
    needsDay6Confirm,
    authRecord,
    workedEvalDay
  };
}

/* =========================================================================
   7. MOTOR CENTRALIZADO DE DISPONIBILIDAD Y PRÓXIMO DESPEGUE
   ========================================================================= */
function isFlightActiveAt(f, evalMs) {
  if (f.isClosed === false && f.hasEfbData === true) {
    const openCeilingMs = Math.max(f.endMs, f.startMs + 14 * 3600000);
    return evalMs >= f.startMs && evalMs <= openCeilingMs;
  }
  return evalMs >= f.startMs && evalMs < f.endMs;
}

/* =========================================================================
   AIRTIME Y PART-TIME
   Airtime: despegue a aterrizaje de cada tramo, acreditado a toda la
   tripulación del vuelo. Part-time: airtime de los tramos que despegan en
   un día marcado libre en la grilla 12x2 (fecha en hora de Chile).
   ========================================================================= */
function tramosConAirtime(f) {
  if (!Array.isArray(f.legEvents)) return [];
  return f.legEvents.filter(ev => ev.hasTakeoff && ev.takeoffMs).map(ev => {
    let air = ev.airMin;
    // Vuelos sincronizados antes de este cambio no traen airMin.
    if (air === undefined) air = (ev.landingMs && ev.takeoffMs) ? Math.round((ev.landingMs - ev.takeoffMs) / 60000) : 0;
    return { ms: ev.takeoffMs, airMin: air || 0 };
  });
}

function airtimeDelPiloto(pilot, desdeMs, hastaMs) {
  const iniU = pilot.ini.toUpperCase();
  const store = getDiasLibresStore();
  let airMin = 0, partTimeMin = 0;
  const findes = new Set();
  getFlights().forEach(f => {
    if (!Array.isArray(f.crew) || !f.crew.some(c => String(c).toUpperCase() === iniU)) return;
    tramosConAirtime(f).forEach(t => {
      if (t.ms < desdeMs || t.ms >= hastaMs) return;
      const dia = msToLocalISODate(t.ms);
      airMin += t.airMin;
      if (esDiaLibre(store, pilot.ini, dia)) partTimeMin += t.airMin;
      const dw = diaSemanaISO(dia);
      if (dw === 6) findes.add(dia);
      else if (dw === 0) findes.add(addDaysToISODate(dia, -1));
    });
  });
  return { airMin, partTimeMin, findesConVuelo: findes.size };
}

function computePilotStatus(pilot, evalMs, matFilter, opts = {}) {
  const pilotIniUpper = pilot.ini.toUpperCase();
  const allFlightsRaw = opts.vuelos || getFlights();
  // Los días libres 12x2 entran como francos, igual que uno registrado a mano.
  // El validador los omite (opts.ignorarLibres) para tratarlos como advertencia de part-time.
  const allActsRaw = opts.ignorarLibres ? getActivities() : getActivities().concat(francosLibresDelPiloto(pilot, evalMs));

  const allFlights = allFlightsRaw.filter(f =>
    !isNaN(f.startMs) && !isNaN(f.endMs) &&
    Array.isArray(f.crew) && f.crew.some(c => c.toUpperCase() === pilotIniUpper)
  );
  const allActs = allActsRaw.filter(a => a.pilotIni && a.pilotIni.toUpperCase() === pilotIniUpper);
  const effectiveRole = getPilotRoleForMaterial(pilot, matFilter);

  // Evaluar los 3 nuevos subsistemas
  const recent90d = evaluateRecentExperience90d(pilot, evalMs, allFlightsRaw);
  const quals = evaluatePilotQualifications(pilot, evalMs);
  const consec = evaluateConsecutiveDuty(pilot, evalMs, allFlightsRaw, allActsRaw);

  // Acumulados DAN 135 (5d, 10d, Mes, trimestre calendario, año calendario).
  // min90d / rem90d / MAX_90D_MIN conservan su nombre, pero ahora son el trimestre calendario (270 h).
  const evalCltParts = cltParts(evalMs);
  const evalYear = evalCltParts.year;
  const evalMonth = evalCltParts.month;

  let min5d = 0, min10d = 0, minMonth = 0, min90d = 0, minYear = 0;
  const ms5dAgo = evalMs - 5 * 86400000;
  const ms10dAgo = evalMs - 10 * 86400000;
  const evalQuarter = Math.floor((evalMonth - 1) / 3);

  allFlights.forEach(f => {
    if (f.startMs <= evalMs) {
      if (f.endMs >= ms5dAgo) min5d += f.blockMin;
      if (f.endMs >= ms10dAgo) min10d += f.blockMin;
      const dp = cltParts(f.startMs);
      if (dp.year === evalYear && dp.month === evalMonth) minMonth += f.blockMin;
      if (dp.year === evalYear && Math.floor((dp.month - 1) / 3) === evalQuarter) min90d += f.blockMin;
      if (dp.year === evalYear) minYear += f.blockMin;
    }
  });

  allActs.filter(a => a.extFlightMin > 0 && a.startMs <= evalMs).forEach(a => {
    if (a.endMs >= ms5dAgo) min5d += a.extFlightMin;
    if (a.endMs >= ms10dAgo) min10d += a.extFlightMin;
    const dp = cltParts(a.startMs);
    if (dp.year === evalYear && dp.month === evalMonth) minMonth += a.extFlightMin;
    if (dp.year === evalYear && Math.floor((dp.month - 1) / 3) === evalQuarter) min90d += a.extFlightMin;
    if (dp.year === evalYear) minYear += a.extFlightMin;
  });

  const rem5d = Math.max(0, DAN135.MAX_5D_MIN - min5d);
  const rem10d = Math.max(0, DAN135.MAX_10D_MIN - min10d);
  const remMonth = Math.max(0, DAN135.MAX_MONTH_MIN - minMonth);
  const rem90d = Math.max(0, DAN135.MAX_90D_MIN - min90d);
  const remYear = Math.max(0, DAN135.MAX_YEAR_MIN - minYear);

  // Descanso continuo más largo de los últimos 7 días. Solo informativo (ficha y CSV del Dashboard): no bloquea,
  // porque las 36 h en 7 días no están en la DAN 135 ni en la Ley 20.321.
  const winStart = evalMs - 7 * 86400000;
  const busyIntervals = [];
  allFlights.forEach(f => {
    const effEnd = isFlightActiveAt(f, evalMs) ? Math.max(f.endMs, evalMs) : f.endMs;
    if (effEnd > winStart && f.startMs < evalMs) busyIntervals.push([Math.max(winStart, f.startMs), Math.min(evalMs, effEnd)]);
  });
  allActs.filter(a => isServiceActivityType(a.type)).forEach(a => {
    if (a.endMs > winStart && a.startMs < evalMs) busyIntervals.push([Math.max(winStart, a.startMs), Math.min(evalMs, a.endMs)]);
  });
  busyIntervals.sort((a, b) => a[0] - b[0]);

  let maxFreeMs = 0, cursor = winStart;
  for (const [s, e] of busyIntervals) {
    if (s > cursor) maxFreeMs = Math.max(maxFreeMs, s - cursor);
    cursor = Math.max(cursor, e);
  }
  maxFreeMs = Math.max(maxFreeMs, evalMs - cursor);
  const maxRest7dHours = Math.round(maxFreeMs / 3600000);

  // Cálculo base de presentación disponible y Próximo Despegue (+60 min)
  let category = "DISPONIBLE";
  let statusRank = 1;
  let presentacionMs = evalMs;
  let isImmediate = true;
  let badgeText = "DISPONIBLE";
  let badgeClass = "st-ok";
  const presInmediataMs = evalMs + (DAN135.REACCION_DISPONIBLE_MIN - DAN135.PRESENTACION_A_DESPEGUE_MIN) * 60000;
  let takeoffSub = `Reacción 2h · Pres: ${formatCltShortTime(presInmediataMs)} CLT`;
  let clockMain = "Sin restricciones";
  let clockSub = "Descanso DAN 135 y traslados al día";

  const activeFlight = allFlights.find(f => isFlightActiveAt(f, evalMs));
  // Si vuela en un día libre (part-time), se muestra el vuelo y no el franco.
  const activeBlock = allActs.find(a => evalMs >= a.startMs && evalMs < a.endMs && !(a.virtual && activeFlight));
  const pastFlights = allFlights.filter(f => !isFlightActiveAt(f, evalMs) && f.endMs <= evalMs);
  // El que terminó último, no el que empezó último: con vuelos solapados o de
  // varios días el descanso se calculaba desde el vuelo equivocado.
  const lastFlight = pastFlights.length
    ? pastFlights.reduce((a, b) => (b.endMs > a.endMs ? b : a))
    : undefined;
  const nextScheduledFlight = allFlights.find(f => f.startMs > evalMs);

  // Verificar descanso de 11h tras Período de Servicio en tierra (Art. 152 ter D Ley 20.321)
  const pastGroundServices = allActs.filter(a => a.type === "Curso o Capacitación" && a.endMs <= evalMs);
  // El que terminó último: la lista guarda lo más nuevo primero, así que el
  // último elemento era el curso más antiguo y adelantaba la liberación.
  const lastGroundService = pastGroundServices.length
    ? pastGroundServices.reduce((a, b) => (b.endMs > a.endMs ? b : a))
    : undefined;
  const groundReleaseMs = lastGroundService ? (lastGroundService.endMs + 11 * 3600000) : 0;

  if (activeBlock) {
    category = "BLOQUEADO";
    statusRank = 4;
    presentacionMs = activeBlock.endMs;
    isImmediate = false;
    badgeText = activeBlock.type.includes("Permiso") ? "PERMISO ADM" :
                activeBlock.type.includes("Simulador") ? "SIMULADOR" :
                activeBlock.type.includes("Curso") ? "CURSO" :
                activeBlock.type.includes("Franco") ? "LIBRE" : "BLOQUEADO";
    badgeClass = "st-leave";
    takeoffSub = `Presentación: ${formatCltDateTime(presentacionMs)}`;
    clockMain = `${badgeText}:`;
    clockSub = activeBlock.note || activeBlock.type;
  } else if (activeFlight) {
    category = "EN PSV";
    statusRank = 2;
    isImmediate = false;
    const elapsedMin = Math.round((evalMs - activeFlight.startMs) / 60000);
    const remPsvMin = Math.max(0, DAN135.PSV_NOMINAL_MIN - elapsedMin);
    const restInfo = calcRequiredRestBreakdown(Math.max(activeFlight.psvMin, elapsedMin), activeFlight.baseType, activeFlight.route);
    const estEndMs = Math.max(activeFlight.endMs, evalMs + 30 * 60000);
    presentacionMs = estEndMs + restInfo.totalUnavailableMin * 60000;
    badgeText = elapsedMin > DAN135.PSV_NOMINAL_MIN ? "PSV > 12h" : "EN PSV";
    badgeClass = elapsedMin > DAN135.PSV_NOMINAL_MIN ? "st-warn" : "st-psv";
    takeoffSub = `Pres: ${formatCltDateTime(presentacionMs)} (${restInfo.tableH}h desc${restInfo.lonTxt} + 60m trasl)`;
    clockMain = `PSV Activo (${activeFlight.aircraft} · POV ${activeFlight.pov})`;
    clockSub = elapsedMin > DAN135.PSV_NOMINAL_MIN
      ? `Transc: ${formatHHMM(elapsedMin)}h · excede 12h nominales en ${formatHHMM(elapsedMin - DAN135.PSV_NOMINAL_MIN)}h · requiere informe 96h DGAC`
      : `Transc: ${formatHHMM(elapsedMin)}h · Rem 12h: ${formatHHMM(remPsvMin)}h`;
  } else if (lastFlight) {
    const restInfo = calcRequiredRestBreakdown(lastFlight.psvMin, lastFlight.baseType, lastFlight.route);
    const releaseMs = lastFlight.endMs + restInfo.totalUnavailableMin * 60000;
    if (evalMs < releaseMs) {
      category = "EN DESCANSO";
      statusRank = 3;
      isImmediate = false;
      presentacionMs = releaseMs;
      badgeText = "EN DESCANSO";
      badgeClass = "st-rest";
      const remTotalMin = Math.ceil((releaseMs - evalMs) / 60000);
      takeoffSub = `Pres: ${formatCltDateTime(releaseMs)} (${restInfo.tableH}h${restInfo.lonTxt} + 30m/30m trasl)`;
      clockMain = `Pres. ${formatCltShortTime(releaseMs)} (faltan ${formatHHMM(remTotalMin)}h)`;
      clockSub = `Descanso ${restInfo.tableH}h${restInfo.lonTxt} + 60m traslado · ${lastFlight.baseType === "POSTA" ? "en posta" : "en base"} (${esc(lastFlight.aircraft)} · POV ${esc(lastFlight.pov)})`;
    } else if (evalMs < groundReleaseMs) {
      category = "EN DESCANSO";
      statusRank = 3;
      isImmediate = false;
      presentacionMs = groundReleaseMs;
      badgeText = "DESC. PS TIERRA";
      badgeClass = "st-rest";
      takeoffSub = `Pres: ${formatCltDateTime(groundReleaseMs)} (11h Art. 152 ter D)`;
      clockMain = `Pres. ${formatCltShortTime(groundReleaseMs)} CLT`;
      clockSub = `Descanso mín. 11h tras servicio en tierra`;
    } else if (nextScheduledFlight) {
      takeoffSub = `Reacción 2h · Pres: ${formatCltShortTime(presInmediataMs)} CLT · Prog POV ${nextScheduledFlight.pov}: ${formatCltDateTime(nextScheduledFlight.startMs)}`;
    }
  } else if (evalMs < groundReleaseMs) {
    category = "EN DESCANSO";
    statusRank = 3;
    isImmediate = false;
    presentacionMs = groundReleaseMs;
    badgeText = "DESC. PS TIERRA";
    badgeClass = "st-rest";
    takeoffSub = `Pres: ${formatCltDateTime(groundReleaseMs)} (11h Art. 152 ter D)`;
    clockMain = `Pres. ${formatCltShortTime(groundReleaseMs)} CLT`;
    clockSub = `Descanso mín. 11h tras servicio en tierra`;
  } else if (nextScheduledFlight) {
    takeoffSub = `Reacción 2h · Pres: ${formatCltShortTime(presInmediataMs)} CLT · Prog POV ${nextScheduledFlight.pov}: ${formatCltDateTime(nextScheduledFlight.startMs)}`;
  }

  // Verificar bloqueos por Jornadas Consecutivas (Ley 20.321 Art. 152 ter H)
  if (consec.isBlocked) {
    category = "BLOQUEADO";
    statusRank = 5;
    isImmediate = false;
    presentacionMs = Math.max(presentacionMs, consec.blockEndMs);
    badgeText = consec.state === "BLOCK_REST_4D" ? "DESC. 4D (10d)" :
                consec.state === "BLOCK_REST_3D" ? "DESC. 3D (6-9d)" :
                consec.state === "BLOCK_MAX_10D" ? "TOPE 10D LEY" : "DESC. 5x2 (2d)";
    badgeClass = "st-alert";
    takeoffSub = `Pres: ${formatCltDateTime(presentacionMs)}`;
    clockMain = consec.regimeLabel;
    clockSub = consec.blockReason;
  }

  // Verificar bloqueos por Habilitaciones Clase A (Médico / IFR / Type Rating del material filtrado)
  const relevantTrExpired = matFilter === "TODOS"
    ? (pilot.hab.length > 0 && pilot.hab.every(m => quals.expiredTypeRatingMaterials.includes(m)))
    : quals.expiredTypeRatingMaterials.some(m => materialMatchesFilter(m, matFilter));

  if (quals.hasGlobalHardBlock || relevantTrExpired) {
    category = "BLOQUEADO";
    statusRank = 6;
    isImmediate = false;
    const itemsBloqueo = [
      ...quals.expiredClassAGlobal,
      ...quals.expiredTypeRatings.filter(q => matFilter === "TODOS" || materialMatchesFilter(q.material, matFilter))
    ];
    const reasons = itemsBloqueo.map(q => `${q.label} ${habPendiente(q) ? "pendiente" : "vencido"}`);
    badgeText = itemsBloqueo.every(habPendiente) ? "HAB. PENDIENTE" : "HAB. VENCIDA";
    badgeClass = "st-alert";
    takeoffSub = "Bloqueado hasta renovación";
    clockMain = "Bloqueo Habilitación Clase A";
    clockSub = reasons.join(" · ");
  }

  // Verificar bloqueos por Entrenamiento Reciente 90 días en el material filtrado
  // Un piloto que no vuela el material filtrado no tiene habilitaciones en esa
  // lista: sin el chequeo de largo, [].every() devuelve true y lo marcaba
  // desentrenado en un material que ni siquiera opera.
  const habsEnFiltro = pilot.hab.filter(m => materialMatchesFilter(m, matFilter));
  const relevant90dExpired = matFilter === "TODOS"
    ? recent90d.allMaterialsExpired
    : (habsEnFiltro.length > 0 && habsEnFiltro.every(m => recent90d.redMaterials.includes(m)));

  if (relevant90dExpired && category !== "BLOQUEADO") {
    category = "BLOQUEADO";
    statusRank = 6;
    isImmediate = false;
    const matsAffected = matFilter === "TODOS"
      ? recent90d.redMaterials.join(", ")
      : habsEnFiltro.join(", ");
    badgeText = "EXP. RECIENTE";
    badgeClass = "st-alert";
    takeoffSub = `Requiere ${DAN135.RECENT_EXP_MIN_EVENTS} desp. y ${DAN135.RECENT_EXP_MIN_EVENTS} aterr. en 90 días`;
    clockMain = `Experiencia reciente incompleta (${matsAffected})`;
    clockSub = recent90d.entries
      .filter(x => x.status === "RED" && (matFilter === "TODOS" || materialMatchesFilter(x.material, matFilter)))
      .map(x => `${x.material}: ${x.takeoffCount}/${x.needed} desp · ${x.landingCount}/${x.needed} aterr`)
      .join(" · ");
  }

  // Verificar topes de horas DAN 135 (5d, 10d, Mes, trimestre, año)
  const limitExceeded = min5d >= DAN135.MAX_5D_MIN || min10d >= DAN135.MAX_10D_MIN || minMonth >= DAN135.MAX_MONTH_MIN || min90d >= DAN135.MAX_90D_MIN || minYear >= DAN135.MAX_YEAR_MIN;
  if (limitExceeded && category === "DISPONIBLE") {
    category = "BLOQUEADO";
    statusRank = 6;
    isImmediate = false;
    badgeText = "TOPE DAN 135";
    badgeClass = "st-alert";
    takeoffSub = "No Disponible (Tope Normativo)";
    clockMain = "Bloqueo Horas";
    clockSub = min90d >= DAN135.MAX_90D_MIN
      ? `Excede 270h en el trimestre (${formatHoursDecimal(min90d)})`
      : (minYear >= DAN135.MAX_YEAR_MIN
        ? `Excede 1.000h en el año (${formatHoursDecimal(minYear)})`
        : "Excede límite horas de vuelo 5d/10d/Mes");
  }

  // Si está DISPONIBLE pero tiene restricciones funcionales Clase B, Day 5 warning, o algún material vencido en vista TODOS
  const partialTrBlocked = matFilter === "TODOS" && !relevantTrExpired && quals.expiredTypeRatingMaterials.length > 0;
  const partial90dBlocked = matFilter === "TODOS" && !relevant90dExpired && recent90d.redMaterials.length > 0;
  if (category === "DISPONIBLE" && (quals.expiredClassB.length > 0 || partialTrBlocked || partial90dBlocked)) {
    badgeText = "DISP. C/ RESTRICC.";
    badgeClass = "st-warn";
    const notes = [];
    if (quals.expiredClassB.length > 0) notes.push(`Restr. func: ${quals.expiredClassB.map(q => q.label).join("/")}`);
    if (partialTrBlocked) {
      const trVencidos = quals.expiredTypeRatings.filter(q => !habPendiente(q)).map(q => q.material);
      const trPendientes = quals.expiredTypeRatings.filter(habPendiente).map(q => q.material);
      if (trVencidos.length) notes.push(`TR vencido: ${trVencidos.join("/")}`);
      if (trPendientes.length) notes.push(`TR pendiente: ${trPendientes.join("/")}`);
    }
    if (partial90dBlocked) notes.push(`>90d en: ${recent90d.redMaterials.join("/")}`);
    clockMain = "Disponible con Restricciones";
    clockSub = notes.join(" · ");
  }

  // Piloto sin habilitación de tipo en el material filtrado: no corresponde
  // mostrarlo ni como disponible ni como bloqueado, sino fuera de esa flota.
  const noHabilitado = matFilter !== "TODOS" && !pilotMatchesMaterial(pilot, matFilter);
  if (noHabilitado) {
    category = "NO HABILITADO";
    statusRank = 9;
    isImmediate = false;
    badgeText = "NO HABILITADO";
    badgeClass = "st-na";
    takeoffSub = `Sin habilitación de tipo en ${matFilter === "A109" ? "A109S/SP" : matFilter}`;
    clockMain = "Fuera de esta flota";
    clockSub = `Habilitado en: ${pilot.hab.join(" / ") || "—"}`;
  }

  // En descanso o en PSV: el tope DAN 135 se revisa a la hora de presentación,
  // igual que validarAsignacion. Si a esa hora sigue sobre el tope, no hay próximo despegue.
  let topeAlPresentarse = false;
  if ((category === "EN DESCANSO" || category === "EN PSV") && !opts._enProyeccion) {
    topeAlPresentarse = computePilotStatus(pilot, presentacionMs, matFilter, { ...opts, _enProyeccion: true }).badgeText === "TOPE DAN 135";
    if (topeAlPresentarse) takeoffSub = "No Disponible (Tope Normativo)";
  }

  // Franco, curso u otra actividad, o descanso por jornadas consecutivas: si al terminar el
  // bloqueo sigue pendiente un descanso (del último vuelo, 11 h tras un curso, jornadas
  // consecutivas u otra actividad), la presentación es al fin de ese descanso. El tope DAN 135
  // se revisa a esa hora, no a la hora evaluada.
  let bloqueoProyectado = false;
  if (category === "BLOQUEADO" && (activeBlock || consec.isBlocked) && !(quals.hasGlobalHardBlock || relevantTrExpired || relevant90dExpired) && !opts._enProyeccion) {
    bloqueoProyectado = true;
    const presOriginalMs = presentacionMs;
    let proy = computePilotStatus(pilot, presentacionMs, matFilter, { ...opts, _enProyeccion: true });
    for (let i = 0; i < 5 && proy.presentacionMs > presentacionMs &&
         (proy.category === "EN DESCANSO" || (proy.category === "BLOQUEADO" && !["HAB. VENCIDA", "HAB. PENDIENTE", "EXP. RECIENTE", "TOPE DAN 135"].includes(proy.badgeText))); i++) {
      presentacionMs = proy.presentacionMs;
      proy = computePilotStatus(pilot, presentacionMs, matFilter, { ...opts, _enProyeccion: true });
    }
    if (presentacionMs !== presOriginalMs) {
      takeoffSub = consec.isBlocked ? `Pres: ${formatCltDateTime(presentacionMs)}` : `Presentación: ${formatCltDateTime(presentacionMs)}`;
    }
    topeAlPresentarse = proy.badgeText === "TOPE DAN 135";
    if (topeAlPresentarse) takeoffSub = "No Disponible (Tope Normativo)";
  }

  // Cálculo final de Próximo Despegue = Hora de Presentación Disponible + 60 min
  // Disponible inmediato: aplica el tiempo de reacción de 2 h desde la hora evaluada.
  if (isImmediate) presentacionMs = presInmediataMs;
  const nextTakeoffMs = presentacionMs + DAN135.PRESENTACION_A_DESPEGUE_MIN * 60000;
  const takeoffTimestamp = (noHabilitado || topeAlPresentarse || (category === "BLOQUEADO" && (quals.hasGlobalHardBlock || relevantTrExpired || relevant90dExpired || (limitExceeded && !bloqueoProyectado))))
    ? Number.MAX_SAFE_INTEGER
    : (isImmediate ? 0 : nextTakeoffMs);

  const takeoffMain = noHabilitado
    ? "—"
    : (takeoffTimestamp === Number.MAX_SAFE_INTEGER
      ? "No Disponible"
      : (isImmediate
        ? `Inmediato +2h (${formatCltShortTime(nextTakeoffMs)} CLT)`
        : formatCltDateTime(nextTakeoffMs)));

  return {
    pilot,
    effectiveRole,
    category,
    noHabilitado,
    statusRank,
    presentacionMs,
    nextTakeoffMs,
    takeoffTimestamp,
    isImmediate,
    badgeText,
    badgeClass,
    takeoffMain,
    takeoffSub,
    clockMain,
    clockSub,
    min5d, min10d, minMonth, min90d, minYear,
    rem5d, rem10d, remMonth, rem90d, remYear,
    airMes: (() => {
      const ini = isoDateStartMs(`${evalYear}-${_pad2(evalMonth)}-01`);
      return airtimeDelPiloto(pilot, ini, evalMs + 1);
    })(),
    maxRest7dHours,
    recent90d,
    quals,
    consec
  };
}

/* =========================================================================
   10b. DÍAS LIBRES MENSUALES (RÉGIMEN 12x2)
   Almacén compartido (dias_libres.json):
     patrones[ini] = [{ from: "YYYY-MM-01", anchor: "YYYY-MM-DD" | null }]
       Desde "from" rige el ciclo de 14 días que parte en el sábado "anchor":
       son libres el sábado y el domingo de cada ciclo. Cambiar el patrón en
       un mes no altera los meses anteriores.
     ajustes[ini]["YYYY-MM-DD"] = true (libre agregado) | false (libre quitado)
   ========================================================================= */
function getDiasLibresStore() {
  const s = cachedParse(KEYS.DIAS_LIBRES, null);
  const store = (s && typeof s === "object") ? s : {};
  if (!store.patrones || typeof store.patrones !== "object") store.patrones = {};
  if (!store.ajustes || typeof store.ajustes !== "object") store.ajustes = {};
  storeCache[KEYS.DIAS_LIBRES] = store;
  return store;
}

function diasEntreISO(aISO, bISO) {
  const [y1, m1, d1] = aISO.split("-").map(Number);
  const [y2, m2, d2] = bISO.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

function diaSemanaISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function patronVigente(store, ini, iso) {
  let vig = null;
  (store.patrones[ini] || []).forEach(e => {
    if (e.from <= iso && (!vig || e.from > vig.from)) vig = e;
  });
  return vig;
}

function esLibrePorPatron(store, ini, iso) {
  const e = patronVigente(store, ini, iso);
  if (!e || !e.anchor) return false;
  const m = ((diasEntreISO(e.anchor, iso) % 14) + 14) % 14;
  return m === 0 || m === 1;
}

function esDiaLibre(store, ini, iso) {
  const aj = store.ajustes[ini];
  if (aj && Object.prototype.hasOwnProperty.call(aj, iso)) return aj[iso] === true;
  return esLibrePorPatron(store, ini, iso);
}

const _inicioDiaMemo = new Map();

function inicioDiaMs(iso) {
  if (!_inicioDiaMemo.has(iso)) _inicioDiaMemo.set(iso, isoDateStartMs(iso));
  return _inicioDiaMemo.get(iso);
}

// Convierte los días libres cercanos a la fecha evaluada en francos de día
// completo (00:00 a 00:00 CLT), uniendo los días seguidos en un solo bloque.
function francosLibresDelPiloto(pilot, evalMs) {
  const store = getDiasLibresStore();
  const tienePatron = (store.patrones[pilot.ini] || []).length > 0;
  const tieneAjustes = Object.keys(store.ajustes[pilot.ini] || {}).length > 0;
  if (!tienePatron && !tieneAjustes) return [];

  const evalISO = msToLocalISODate(evalMs);
  const desde = addDaysToISODate(evalISO, -50);
  const hasta = addDaysToISODate(evalISO, 40);
  const out = [];
  let inicioRacha = null, cur = desde;
  while (cur <= hasta) {
    const libre = esDiaLibre(store, pilot.ini, cur);
    if (libre && !inicioRacha) inicioRacha = cur;
    if (!libre && inicioRacha) {
      out.push({ id: `LIBRE_${pilot.ini}_${inicioRacha}`, pilotIni: pilot.ini, type: "Franco / Día Libre",
        startMs: inicioDiaMs(inicioRacha), endMs: inicioDiaMs(cur), note: "Día libre 12x2", extFlightMin: 0, virtual: true });
      inicioRacha = null;
    }
    cur = addDaysToISODate(cur, 1);
  }
  if (inicioRacha) {
    out.push({ id: `LIBRE_${pilot.ini}_${inicioRacha}`, pilotIni: pilot.ini, type: "Franco / Día Libre",
      startMs: inicioDiaMs(inicioRacha), endMs: inicioDiaMs(cur), note: "Día libre 12x2", extFlightMin: 0, virtual: true });
  }
  return out;
}
/* =========================================================================
   FLOTA COMÚN, DERIVADA DE FLEET_REG_TO_MAT (manda el dashboard / EFB)
   ========================================================================= */
const MATERIALES_DISPONIBLES = ["G-150", "D-228", "PC-12", "L-410", "PC-24", "A109S", "A109SP"];
// Flota activa según el parte diario de mantenimiento (05/12/2026). Las demás
// matrículas de FLEET_REG_TO_MAT solo sirven para reconocer registros antiguos.
// CC-AAQ fue desregistrada y ya no pertenece al AOC.
const FLOTA_ACTIVA = ["CC-AOA", "CC-CWK", "CC-CWC", "CC-CWX", "CC-ANY", "CC-DLI", "CC-DPA", "CC-DPB",
  "CC-DRS", "CC-ACK", "CC-ANZ", "CC-DBA", "CC-AHY"];
const FLEET_MASTER = Object.entries(FLEET_REG_TO_MAT)
  .filter(([mat]) => FLOTA_ACTIVA.includes(mat))
  .map(([mat, model]) => ({ mat, model, base: "SCEL" }))
  .sort((a, b) => MATERIALES_DISPONIBLES.indexOf(a.model) - MATERIALES_DISPONIBLES.indexOf(b.model) || a.mat.localeCompare(b.mat));

/* =========================================================================
   PILOTOS RETIRADOS
   Sus registros se eliminan de los archivos compartidos de _OPS_CONFIG
   (habilitaciones, actividades, fechas base 90d, autorizaciones, días libres).
   Los POV ya volados no se tocan: son el registro de la aeronave y del resto
   de la tripulación.
   ========================================================================= */
const PILOTOS_RETIRADOS = ["FCh"];

function purgarPilotosRetirados() {
  const fuera = new Set(PILOTOS_RETIRADOS.map(x => x.toUpperCase()));
  const esRetirado = (ini) => fuera.has(String(ini || "").toUpperCase());
  const cambiados = [];

  const quals = cachedParse(KEYS.QUALIFICATIONS, {});
  if (quals && typeof quals === "object") {
    const keys = Object.keys(quals).filter(esRetirado);
    if (keys.length) { keys.forEach(k => delete quals[k]); persist(KEYS.QUALIFICATIONS, quals); cambiados.push("habilitaciones.json"); }
  }
  const base = getBaseline90d();
  const kb = Object.keys(base || {}).filter(esRetirado);
  if (kb.length) { kb.forEach(k => delete base[k]); saveBaseline90dStore(base); cambiados.push("entrenamiento_90d_base.json"); }

  const auth = getConsecAuthList();
  const auth2 = auth.filter(a => !esRetirado(a.pilotIni));
  if (auth2.length !== auth.length) { saveConsecAuthList(auth2); cambiados.push("jornadas_consecutivas_auth.json"); }

  const acts = getActivities();
  const acts2 = acts.filter(a => !esRetirado(a.pilotIni));
  if (acts2.length !== acts.length) { saveActivities(acts2); cambiados.push("tripulacion_eventos.json"); }

  const dl = getDiasLibresStore();
  const kp = Object.keys(dl.patrones).filter(esRetirado), ka = Object.keys(dl.ajustes).filter(esRetirado);
  if (kp.length || ka.length) {
    kp.forEach(k => delete dl.patrones[k]); ka.forEach(k => delete dl.ajustes[k]);
    persist(KEYS.DIAS_LIBRES, dl); cambiados.push("dias_libres.json");
  }
  return cambiados;
}

function archivoCompartido(nombre) {
  switch (nombre) {
    case "habilitaciones.json": return getQualificationsStore();
    case "entrenamiento_90d_base.json": return getBaseline90d();
    case "jornadas_consecutivas_auth.json": return getConsecAuthList();
    case "tripulacion_eventos.json": return getActivities();
    case "dias_libres.json": return getDiasLibresStore();
  }
  return null;
}

/* =========================================================================
   VALIDACIÓN DE ASIGNACIÓN (la usan el Dashboard y Planificación)
   takeoffMs: despegue planificado. opciones:
     rol: "PIC" | "SIC" | "REF"       funcReq: DOMESTIC | INTL | INST_VFR | INST_IFR | EXAM
     finMs: fin del PSV del vuelo nuevo (para choques y descanso posterior)
     bloqueMin: tiempo de vuelo planificado (para topes 5d / 10d / mes / trimestre / año)
     route: ruta del vuelo nuevo ("SCEL-SCIP"), para el descanso por cambio de longitud
     ignorarPov: POV que se está editando (no choca consigo mismo)
     vuelos: lista de vuelos a considerar (por defecto, los del dashboard)
   ========================================================================= */
function validarAsignacion(pilot, mat, takeoffMs, opciones = {}) {
  const { rol = null, funcReq = "DOMESTIC", finMs = null, bloqueMin = 0, ignorarPov = null, route = "" } = opciones;
  const vuelos = (opciones.vuelos || getFlights())
    .filter(f => !ignorarPov || String(f.pov) !== String(ignorarPov));
  const presentationMs = takeoffMs - DAN135.PRESENTACION_A_DESPEGUE_MIN * 60000;
  const st = computePilotStatus(pilot, presentationMs, mat, { ignorarLibres: true, vuelos });
  const errors = [], warnings = [];
  const iniU = pilot.ini.toUpperCase();

  // 1. Habilitación del material y condición de comandante
  if (!isPilotRatedForMaterial(pilot, mat)) errors.push(`No posee habilitación de flota para ${mat}.`);
  else if (rol === "PIC" && !isPilotPicForMaterial(pilot, mat)) errors.push(`No tiene condición de comandante (PIC) en ${mat}.`);

  // 2. Habilitaciones Clase A
  st.quals.expiredClassAGlobal.forEach(q => errors.push(`Habilitación obligatoria ${habPendiente(q) ? "pendiente" : "vencida"}: ${q.label}.`));
  if (st.quals.expiredTypeRatingMaterials.includes(mat)) errors.push(`Type Rating ${mat} ${habPendiente(st.quals.expiredTypeRatings.find(q => q.material === mat)) ? "pendiente" : "vencido"}.`);

  // 3. Habilitaciones Clase B (restricciones funcionales)
  const hasExpired = (k) => st.quals.expiredClassB.some(q => q.key === k);
  const vencOPend = (k, venc) => (habPendiente(st.quals.expiredClassB.find(q => q.key === k)) ? "pendiente" : venc);
  if (funcReq === "INTL" && hasExpired("INGLES")) errors.push(`Restricción funcional: Inglés Aeronáutico OACI ${vencOPend("INGLES", "vencido")} (no apto vuelo internacional).`);
  if (funcReq === "INST_VFR" && hasExpired("IV")) errors.push(`Restricción funcional: Habilitación IV ${vencOPend("IV", "vencida")}.`);
  if (funcReq === "INST_IFR" && hasExpired("IVI")) errors.push(`Restricción funcional: Habilitación IVI ${vencOPend("IVI", "vencida")}.`);
  if (funcReq === "EXAM" && hasExpired("IE")) errors.push(`Restricción funcional: Habilitación IE ${vencOPend("IE", "vencida")}.`);

  // 4. Experiencia reciente 90 días
  const r90 = st.recent90d.perMaterial[mat];
  if (r90 && r90.status === "RED") errors.push(`Experiencia reciente insuficiente en ${mat}: ${r90.takeoffCount}/${r90.needed} despegues y ${r90.landingCount}/${r90.needed} aterrizajes en 90 días.`);
  if (r90 && r90.status === "YELLOW") warnings.push(`Experiencia reciente en ${mat} próxima a caducar (${r90.statusLabel}).`);

  // 5. Descanso previo y próximo despegue
  if (st.category === "EN PSV" || st.category === "EN DESCANSO") {
    errors.push(`En servicio o descanso obligatorio. Próximo despegue habilitado: ${st.takeoffMain}.`);
  } else if (!st.isImmediate && st.takeoffTimestamp !== Number.MAX_SAFE_INTEGER && takeoffMs < st.nextTakeoffMs) {
    errors.push(`Despegue (${formatCltShortTime(takeoffMs)} CLT) anterior al próximo despegue permitido (${st.takeoffMain}).`);
  } else if (st.isImmediate && takeoffMs >= Date.now()) {
    // Tiempo de reacción: un piloto disponible en casa no despega antes de 2 h desde ahora.
    const minTakeoffMs = Date.now() + DAN135.REACCION_DISPONIBLE_MIN * 60000;
    if (takeoffMs < minTakeoffMs) errors.push(`Tiempo de reacción de 2 h: un piloto disponible en casa no puede despegar antes de las ${formatCltShortTime(minTakeoffMs)} CLT.`);
  }
  if (st.badgeText === "TOPE DAN 135") errors.push(`Tope DAN 135: ${st.clockSub}.`);

  // 5b. Topes de horas si se suma este vuelo
  if (bloqueMin > 0) {
    const topes = [
      [st.min5d, DAN135.MAX_5D_MIN, "5 días (34 h)"],
      [st.min10d, DAN135.MAX_10D_MIN, "10 días (68 h)"],
      [st.minMonth, DAN135.MAX_MONTH_MIN, "mes (100 h)"],
      [st.min90d, DAN135.MAX_90D_MIN, "trimestre (270 h)"],
      [st.minYear, DAN135.MAX_YEAR_MIN, "año (1.000 h)"]
    ];
    topes.forEach(([lleva, max, txt]) => {
      if (lleva < max && lleva + bloqueMin > max) errors.push(`Con este vuelo excede el tope de ${txt}: lleva ${formatHoursDecimal(lleva)} + ${formatHoursDecimal(bloqueMin)}.`);
    });
  }

  // 5c. Choques y descanso posterior dentro del período del vuelo nuevo
  if (finMs && finMs > presentationMs) {
    const propios = vuelos.filter(f => Array.isArray(f.crew) && f.crew.some(c => String(c).toUpperCase() === iniU) && !isNaN(f.startMs) && !isNaN(f.endMs));
    const choque = propios.find(f => f.startMs < finMs && f.endMs > presentationMs);
    if (choque) {
      errors.push(`Choca con POV ${choque.pov} (${formatCltDateTime(choque.startMs)} – ${formatCltShortTime(choque.endMs)} CLT).`);
    } else {
      const siguiente = propios.filter(f => f.startMs >= finMs).sort((a, b) => a.startMs - b.startMs)[0];
      if (siguiente) {
        const desc = calcRequiredRestBreakdown(Math.round((finMs - presentationMs) / 60000), "BASE", route);
        const liberaMs = finMs + desc.totalUnavailableMin * 60000;
        if (siguiente.startMs < liberaMs) {
          errors.push(`Descanso insuficiente antes del POV ${siguiente.pov}: tras este vuelo queda libre a las ${formatCltDateTime(liberaMs)} (${desc.tableH} h${desc.lonTxt} + 60 min de traslado).`);
        }
      }
    }
    const act = getActivities().find(a => a.pilotIni && a.pilotIni.toUpperCase() === iniU && a.startMs < finMs && a.endMs > presentationMs);
    if (act) errors.push(`Tiene registrado ${act.type}${act.note ? " (" + act.note + ")" : ""} en ese horario.`);
  }

  // 5d. Día libre de la grilla 12x2: se puede volar, pero cuenta como part-time.
  const dlStore = getDiasLibresStore();
  const diasVuelo = new Set([msToLocalISODate(takeoffMs)]);
  if (finMs) { let d = msToLocalISODate(presentationMs); const fin = msToLocalISODate(finMs - 60000); let g = 0; while (d <= fin && g < 5) { diasVuelo.add(d); d = addDaysToISODate(d, 1); g++; } }
  if ([...diasVuelo].some(d => esDiaLibre(dlStore, pilot.ini, d))) {
    warnings.push("Día libre en la grilla 12x2: si vuela, las horas se pagan como part-time.");
  }

  // 6. Jornadas consecutivas (Ley 20.321 Art. 152 ter H)
  if (st.consec.isBlocked) {
    errors.push(`Bloqueo por jornadas consecutivas: ${st.consec.blockReason}`);
  } else if (st.consec.activeStreak === 5 && !st.consec.authRecord && !st.consec.workedEvalDay) {
    warnings.push("Completó 5 días consecutivos: asignar este día requiere confirmación explícita del 6° día (interrumpe esquema 5x2).");
  }

  return { errors, warnings, st, presentationMs };
}


/* =============================================================================
   INTERFAZ COMÚN (Dashboard y Planificación)
   Marca con el logo oficial de Aerocardal, tema claro (paleta del portal
   Workfast, por defecto) u oscuro, versión visible y secciones plegables.
   La preferencia de tema y qué secciones están minimizadas se guardan en este
   navegador; no viajan a Drive.
   ============================================================================= */
const LOGO_AEROCARDAL = "data:image/png;base64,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";
const UI_KEYS = { TEMA: "aerocardal_ui_tema", PLEGADOS: "aerocardal_ui_plegados" };

function aplicarLogos() {
  document.querySelectorAll("img[data-logo]").forEach(img => { img.src = LOGO_AEROCARDAL; });
}

function temaActual() {
  return document.documentElement.getAttribute("data-tema") === "oscuro" ? "oscuro" : "claro";
}

function aplicarTema(tema) {
  document.documentElement.setAttribute("data-tema", tema);
  try { localStorage.setItem(UI_KEYS.TEMA, tema); } catch {}
  const b = document.getElementById("btnTema");
  if (b) {
    b.textContent = tema === "oscuro" ? "☀️" : "🌙";
    b.title = tema === "oscuro" ? "Cambiar a tema claro" : "Cambiar a tema oscuro";
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", tema === "oscuro" ? "#0B1324" : "#FFFFFF");
}

function alternarTema() { aplicarTema(temaActual() === "oscuro" ? "claro" : "oscuro"); }

function mostrarVersion(version) {
  document.querySelectorAll("[data-app-version]").forEach(el => { el.textContent = "v" + version; });
  if (!document.title.includes("v" + version)) document.title = `${document.title} · v${version}`;
}

function _leerPlegados() {
  try { return JSON.parse(localStorage.getItem(UI_KEYS.PLEGADOS)) || {}; } catch { return {}; }
}
function _guardarPlegados(obj) {
  try { localStorage.setItem(UI_KEYS.PLEGADOS, JSON.stringify(obj)); } catch {}
}

/* Toda sección con data-plegable="id" se puede minimizar. Su primer hijo es la
   cabecera (queda visible); al minimizar se ocultan los demás hijos. El botón
   ▾ va junto al título, fuera de él, para que los textos que el código
   actualiza (títulos con fecha, contadores) no lo borren. */
function iniciarPlegables(app) {
  const estado = _leerPlegados();
  document.querySelectorAll("[data-plegable]").forEach(sec => {
    if (sec.dataset.plegableListo) return;
    sec.dataset.plegableListo = "1";
    const clave = `${app}:${sec.getAttribute("data-plegable")}`;
    const cab = sec.firstElementChild;
    if (!cab) return;
    cab.classList.add("cabecera-plegable");

    let tit = cab.querySelector("[data-titulo-plegable]") || cab.querySelector("h1, h2, h3") || cab.firstElementChild;
    if (!tit) {
      tit = document.createElement("span");
      while (cab.firstChild) tit.appendChild(cab.firstChild);
      cab.appendChild(tit);
    }
    const envoltura = document.createElement("div");
    envoltura.className = "titulo-plegable";
    tit.parentNode.insertBefore(envoltura, tit);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "plegar-btn";
    btn.textContent = "▾";
    envoltura.appendChild(btn);
    envoltura.appendChild(tit);
    tit.classList.add("titulo-clic");

    const pintar = () => {
      const plegada = sec.classList.contains("plegada");
      btn.setAttribute("aria-expanded", plegada ? "false" : "true");
      btn.title = plegada ? "Mostrar sección" : "Minimizar sección";
    };
    const alternar = (ev) => {
      if (ev) ev.stopPropagation();
      sec.classList.toggle("plegada");
      const e = _leerPlegados();
      if (sec.classList.contains("plegada")) e[clave] = true; else delete e[clave];
      _guardarPlegados(e);
      pintar();
    };
    btn.addEventListener("click", alternar);
    tit.addEventListener("click", alternar);
    if (estado[clave]) sec.classList.add("plegada");
    pintar();
  });
}

function iniciarInterfaz(app, version) {
  aplicarLogos();
  aplicarTema(temaActual());
  mostrarVersion(version);
  iniciarPlegables(app);
}

/* =========================================================================
   TRIPULACIONES EDITABLES (_OPS_CONFIG/tripulaciones.json)
   La lista PILOTOS_DB de arriba queda como respaldo. Si hay una versión
   guardada desde la pestaña Tripulaciones del Dashboard (en este equipo o
   leída de Drive), sus pilotos activos reemplazan a los de la lista.
   Los retirados (activo: false) no se cargan, pero sus registros se conservan.
   ========================================================================= */
const TRIPULACIONES_ARCHIVO = "tripulaciones.json";
const TRIPULACIONES_KEY = "aerocardal_ops_v1_tripulaciones";
const PILOTOS_DB_CODIGO = PILOTOS_DB.map(p => JSON.parse(JSON.stringify(p)));
// Todos los pilotos del archivo, activos y retirados, en su orden. resolvePilotIni
// busca aquí: retirar a un piloto no cambia a quién se le atribuyen sus vuelos.
const PILOTOS_PARA_RESOLVER = [];

// Entrada del archivo -> piloto con el mismo formato de PILOTOS_DB.
function pilotoDesdeTripulacion(t) {
  // Sin < > " ' ` &: estos textos se pintan en el HTML de las tres apps.
  const txt = (v) => (v === null || v === undefined) ? "" : String(v).replace(/[<>"'`&]/g, "").trim();
  const ini = txt(t.ini);
  const apellido = txt(t.apellido), nombrePila = txt(t.nombrePila);
  const hab = (Array.isArray(t.hab) ? t.hab : []).map(txt).filter(Boolean);
  const p = {
    ini, apellido, nombrePila,
    displayName: txt(t.displayName) || `${apellido}, ${nombrePila}`,
    full: txt(t.full) || `${apellido}, ${nombrePila}`,
    rut: txt(t.rut), lic: txt(t.lic)
  };
  if (t.sicAvion === true) p.sicAvion = true;
  p.hab = hab;
  if (Array.isArray(t.picHab)) p.picHab = t.picHab.map(txt).filter(m => hab.includes(m));
  return p;
}

// Archivo utilizable: lista de pilotos con iniciales (solo letras) únicas y al menos uno activo.
function tripulacionValida(store) {
  if (!store || typeof store !== "object" || !Array.isArray(store.pilotos)) return false;
  const vistas = new Set();
  for (const t of store.pilotos) {
    if (!t || typeof t !== "object") return false;
    const ini = String(t.ini || "").trim().toUpperCase();
    if (!/^[A-ZÁÉÍÓÚÑ]{1,6}$/.test(ini) || vistas.has(ini)) return false;
    vistas.add(ini);
  }
  return store.pilotos.some(t => t.activo !== false);
}

// Piloto o material que no está en la lista del código: sus habilitaciones nacen
// sin fechas y pendientes (bloquean) hasta que Operaciones cargue las reales. Lo
// que está en la lista del código conserva las habilitaciones por defecto de siempre.
function pendientesFueraDelCodigo(p, items) {
  const cod = PILOTOS_DB_CODIGO.find(c => c.ini === p.ini);
  return items.map(q => {
    if (!q.applies || (cod && (!q.material || cod.hab.includes(q.material)))) return q;
    return { ...q, examDate: "", expiryDate: "", pendiente: true };
  });
}

function aplicarTripulaciones(store) {
  if (!tripulacionValida(store)) return false;
  const activos = store.pilotos.filter(t => t.activo !== false).map(pilotoDesdeTripulacion);
  PILOTOS_DB.splice(0, PILOTOS_DB.length, ...activos);
  PILOTOS_PARA_RESOLVER.splice(0, PILOTOS_PARA_RESOLVER.length, ...store.pilotos.map(pilotoDesdeTripulacion));
  _qualsRevisadas = null;   // las habilitaciones se vuelven a revisar contra la lista nueva
  return true;
}

function getTripulacionesStore() { return cachedParse(TRIPULACIONES_KEY, null); }

// Aplica y guarda en este equipo. Un archivo inválido no reemplaza la lista vigente.
function guardarTripulaciones(store) {
  if (!aplicarTripulaciones(store)) return false;
  persist(TRIPULACIONES_KEY, store);
  return true;
}

// Al cargar la página: la última versión conocida en este equipo.
(function () {
  const guardada = getTripulacionesStore();
  if (guardada) aplicarTripulaciones(guardada);
})();
