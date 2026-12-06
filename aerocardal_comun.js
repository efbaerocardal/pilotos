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
  { ini: "CB", apellido: "Briones", nombrePila: "Cristobal", displayName: "Briones, Cristobal", full: "Briones B., Cristobal", rut: "10.345.076-4", lic: "TLA 2108", hab: ["PC-24"] },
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
  const byIni = PILOTOS_DB.find(p => normalizeStr(p.ini) === clean);
  if (byIni) return byIni.ini;
  const byName = PILOTOS_DB.find(p =>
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
function calcRequiredRestBreakdown(psvMin, baseType = "BASE") {
  const hCeil = Math.max(7, Math.min(18, Math.ceil(psvMin / 60)));
  const tableH = DAN135.REST_TABLE[hCeil] || 10;
  const regRestMin = tableH * 60;
  const transferToRestMin = DAN135.TRASLADO_HACIA_DESCANSO_MIN;   // 30 min
  const transferFromRestMin = DAN135.TRASLADO_DESDE_DESCANSO_MIN; // 30 min
  const totalUnavailableMin = regRestMin + transferToRestMin + transferFromRestMin; // tableH + 60 min
  return {
    tableH,
    regRestMin,
    transferToRestMin,
    transferFromRestMin,
    totalUnavailableMin,
    baseType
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
      label: `Type Rating ${mat}`,
      material: mat,
      category: "A",
      applies: true,
      examDate: subMonthsISO(3),
      expiryDate: addMonthsISO(9),
      notes: `Habilitación de Tipo ${mat}`
    });
  });
  return items;
}

function getQualificationsStore() {
  if (storeCache[KEYS.QUALIFICATIONS]) return storeCache[KEYS.QUALIFICATIONS];

  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEYS.QUALIFICATIONS)) || {}; } catch { store = {}; }
  let changed = false;

  PILOTOS_DB.forEach(p => {
    if (!Array.isArray(store[p.ini]) || store[p.ini].length === 0) {
      store[p.ini] = buildDefaultQualsForPilot(p);
      changed = true;
      return;
    }
    // Falta un Type Rating de un material habilitado: se agrega.
    p.hab.forEach(mat => {
      const trKey = `TR_${mat}`;
      if (!store[p.ini].some(q => q.key === trKey)) {
        const def = buildDefaultQualsForPilot(p).find(q => q.key === trKey);
        if (def) { store[p.ini].push(def); changed = true; }
      }
    });
    // Sobra un Type Rating de un material que el piloto ya no vuela: se retira,
    // porque si no seguia contando para el bloqueo por habilitación vencida.
    const antes = store[p.ini].length;
    store[p.ini] = store[p.ini].filter(q => !q.key || !q.key.startsWith("TR_") || p.hab.includes(q.material || q.key.slice(3)));
    if (store[p.ini].length !== antes) changed = true;
  });

  if (changed) localStorage.setItem(KEYS.QUALIFICATIONS, JSON.stringify(store));
  storeCache[KEYS.QUALIFICATIONS] = store;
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
    const bIn = parseHHMMToMin(pickField(t, ["blockIn", "in"], /time_in|block.*in|^in$|calzos.*lleg|eta/i) || pTramo.eta_utc);
    const origen = pickField(t, ["origen", "from", "dep"], /_desde$|origen|^from$|^dep$/i) || pTramo.origen || "SCEL";
    const destino = pickField(t, ["destino", "to", "arr"], /_dest$|dest|^to$|^arr$/i) || pTramo.destino || "SCEL";
    const pfRaw = pickField(t, ["pf", "pilotFlying", "desp_ini"], /_pf$|^pf$|pilotflying/i);

    const blockMin = (bOut !== null && bIn !== null) ? (bIn - bOut + 1440) % 1440 : 0;
    const hasTakeoff = aOff !== null || (explicitClosed && bOut !== null && blockMin > 0);
    const hasLanding = aOn !== null || (explicitClosed && bIn !== null && blockMin > 0);
    const takeoffMin = aOff !== null ? aOff : bOut;
    const landingMin = aOn !== null ? aOn : bIn;

    byDate[d].push({
      date: d, bOut, aOff, aOn, bIn, blockMin, origen, destino,
      hasTakeoff, hasLanding, takeoffMin, landingMin,
      pfIni: resolvePilotIni(pfRaw)
    });
  });

  const dates = Object.keys(byDate).sort();
  if (dates.length === 0) dates.push(baseDate);

  const dutyIniRaw = pickField(src, ["duty_start", "dutyInicio", "inicioDuty", "dutyStart", "psvInicio"], /duty_start|duty.*ini|ini.*duty|psv.*ini|dutystart/i);
  const dutyFinRaw = pickField(src, ["duty_end", "dutyFin", "finDuty", "terminoDuty", "dutyEnd", "psvFin"], /duty_end|duty.*fin|fin.*duty|term.*duty|psv.*fin|dutyend/i);
  const hasEfbData = g.haSidoGuardado === true;

  return dates.map((d, idx) => {
    const legs = byDate[d] || [];
    let startMin = idx === 0 ? parseHHMMToMin(dutyIniRaw) : null;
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
    if (endMin === null && lastLeg?.bIn !== null && lastLeg?.bIn !== undefined) endMin = (lastLeg.bIn + 30) % 1440;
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
          const pfTramo = (ev.pfIni || "").toUpperCase();
          const credited = pfTramo
            ? pfTramo === pilotIniUpper
            : (f.picIni || "").toUpperCase() === pilotIniUpper;
          if (!credited) return;
          if (ev.hasTakeoff && ev.takeoffMs && ev.takeoffMs <= evalMs) takeoffs.push({ ms: ev.takeoffMs, source: `POV ${f.pov}` });
          if (ev.hasLanding && ev.landingMs && ev.landingMs <= evalMs) landings.push({ ms: ev.landingMs, source: `POV ${f.pov}` });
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
function evaluatePilotQualifications(pilot, evalMs) {
  const store = getQualificationsStore();
  const list = store[pilot.ini] || [];
  const thresholdDays = getOpsSettings().qualAlertDays || 30;
  const evalDayStart = isoDateStartMs(msToLocalISODate(evalMs));

  const evaluatedItems = list.map(item => {
    if (!item.applies || !item.expiryDate) {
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
    if (q.key === "INGLES") return "Restringido a vuelos nacionales (Inglés OACI vencido)";
    return `${q.label} vencida`;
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

  // Acumulados DAN 135 (5d, 10d, Mes, 90d)
  const evalCltParts = cltParts(evalMs);
  const evalYear = evalCltParts.year;
  const evalMonth = evalCltParts.month;

  let min5d = 0, min10d = 0, minMonth = 0, min90d = 0;
  const ms5dAgo = evalMs - 5 * 86400000;
  const ms10dAgo = evalMs - 10 * 86400000;
  const ms90dAgo = evalMs - 90 * 86400000;

  allFlights.forEach(f => {
    if (f.startMs <= evalMs) {
      if (f.endMs >= ms5dAgo) min5d += f.blockMin;
      if (f.endMs >= ms10dAgo) min10d += f.blockMin;
      if (f.endMs >= ms90dAgo) min90d += f.blockMin;
      const dp = cltParts(f.startMs);
      if (dp.year === evalYear && dp.month === evalMonth) minMonth += f.blockMin;
    }
  });

  allActs.filter(a => a.extFlightMin > 0 && a.startMs <= evalMs).forEach(a => {
    if (a.endMs >= ms5dAgo) min5d += a.extFlightMin;
    if (a.endMs >= ms10dAgo) min10d += a.extFlightMin;
    if (a.endMs >= ms90dAgo) min90d += a.extFlightMin;
    const dp = cltParts(a.startMs);
    if (dp.year === evalYear && dp.month === evalMonth) minMonth += a.extFlightMin;
  });

  const rem5d = Math.max(0, DAN135.MAX_5D_MIN - min5d);
  const rem10d = Math.max(0, DAN135.MAX_10D_MIN - min10d);
  const remMonth = Math.max(0, DAN135.MAX_MONTH_MIN - minMonth);
  const rem90d = Math.max(0, DAN135.MAX_90D_MIN - min90d);

  // Descanso semanal 36h en 7 días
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
                activeBlock.type.includes("Franco") ? "FRANCO" : "BLOQUEADO";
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
    const restInfo = calcRequiredRestBreakdown(Math.max(activeFlight.psvMin, elapsedMin), activeFlight.baseType);
    const estEndMs = Math.max(activeFlight.endMs, evalMs + 30 * 60000);
    presentacionMs = estEndMs + restInfo.totalUnavailableMin * 60000;
    badgeText = elapsedMin > DAN135.PSV_NOMINAL_MIN ? "PSV > 12h" : "EN PSV";
    badgeClass = elapsedMin > DAN135.PSV_NOMINAL_MIN ? "st-warn" : "st-psv";
    takeoffSub = `Pres: ${formatCltDateTime(presentacionMs)} (${restInfo.tableH}h desc + 60m trasl)`;
    clockMain = `PSV Activo (${activeFlight.aircraft} · POV ${activeFlight.pov})`;
    clockSub = elapsedMin > DAN135.PSV_NOMINAL_MIN
      ? `Transc: ${formatHHMM(elapsedMin)}h · excede 12h nominales en ${formatHHMM(elapsedMin - DAN135.PSV_NOMINAL_MIN)}h · requiere informe 96h DGAC`
      : `Transc: ${formatHHMM(elapsedMin)}h · Rem 12h: ${formatHHMM(remPsvMin)}h`;
  } else if (lastFlight) {
    const restInfo = calcRequiredRestBreakdown(lastFlight.psvMin, lastFlight.baseType);
    const releaseMs = lastFlight.endMs + restInfo.totalUnavailableMin * 60000;
    if (evalMs < releaseMs) {
      category = "EN DESCANSO";
      statusRank = 3;
      isImmediate = false;
      presentacionMs = releaseMs;
      badgeText = "EN DESCANSO";
      badgeClass = "st-rest";
      const remTotalMin = Math.ceil((releaseMs - evalMs) / 60000);
      takeoffSub = `Pres: ${formatCltDateTime(releaseMs)} (${restInfo.tableH}h + 30m/30m trasl)`;
      clockMain = `Pres. ${formatCltShortTime(releaseMs)} (faltan ${formatHHMM(remTotalMin)}h)`;
      clockSub = `Descanso ${restInfo.tableH}h + 60m traslado · ${lastFlight.baseType === "POSTA" ? "en posta" : "en base"} (${esc(lastFlight.aircraft)} · POV ${esc(lastFlight.pov)})`;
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
    const reasons = [
      ...quals.expiredClassAGlobal.map(q => `${q.label} vencido`),
      ...quals.expiredTypeRatings.filter(q => matFilter === "TODOS" || materialMatchesFilter(q.material, matFilter)).map(q => `${q.label} vencido`)
    ];
    badgeText = "HAB. VENCIDA";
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

  // Verificar topes de horas DAN 135 (5d, 10d, Mes, 36h/7d)
  const limitExceeded = min5d >= DAN135.MAX_5D_MIN || min10d >= DAN135.MAX_10D_MIN || minMonth >= DAN135.MAX_MONTH_MIN || min90d >= DAN135.MAX_90D_MIN || maxRest7dHours < 36;
  if (limitExceeded && category === "DISPONIBLE") {
    category = "BLOQUEADO";
    statusRank = 6;
    isImmediate = false;
    badgeText = "TOPE DAN 135";
    badgeClass = "st-alert";
    takeoffSub = "No Disponible (Tope Normativo)";
    clockMain = "Bloqueo Horas / Descanso 7d";
    clockSub = maxRest7dHours < 36
      ? `Descanso máx 7d: ${maxRest7dHours}h (< 36h)`
      : (min90d >= DAN135.MAX_90D_MIN
        ? `Excede 270h en 90 días (${formatHoursDecimal(min90d)})`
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
    if (partialTrBlocked) notes.push(`TR vencido: ${quals.expiredTypeRatingMaterials.join("/")}`);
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

  // Cálculo final de Próximo Despegue = Hora de Presentación Disponible + 60 min
  // Disponible inmediato: aplica el tiempo de reacción de 2 h desde la hora evaluada.
  if (isImmediate) presentacionMs = presInmediataMs;
  const nextTakeoffMs = presentacionMs + DAN135.PRESENTACION_A_DESPEGUE_MIN * 60000;
  const takeoffTimestamp = (noHabilitado || (category === "BLOQUEADO" && (quals.hasGlobalHardBlock || relevantTrExpired || relevant90dExpired || limitExceeded)))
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
    min5d, min10d, minMonth, min90d,
    rem5d, rem10d, remMonth, rem90d,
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
     bloqueMin: tiempo de vuelo planificado (para topes 5d / 10d / mes / 90d)
     ignorarPov: POV que se está editando (no choca consigo mismo)
     vuelos: lista de vuelos a considerar (por defecto, los del dashboard)
   ========================================================================= */
function validarAsignacion(pilot, mat, takeoffMs, opciones = {}) {
  const { rol = null, funcReq = "DOMESTIC", finMs = null, bloqueMin = 0, ignorarPov = null } = opciones;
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
  st.quals.expiredClassAGlobal.forEach(q => errors.push(`Habilitación obligatoria vencida: ${q.label}.`));
  if (st.quals.expiredTypeRatingMaterials.includes(mat)) errors.push(`Type Rating ${mat} vencido.`);

  // 3. Habilitaciones Clase B (restricciones funcionales)
  const hasExpired = (k) => st.quals.expiredClassB.some(q => q.key === k);
  if (funcReq === "INTL" && hasExpired("INGLES")) errors.push("Restricción funcional: Inglés Aeronáutico OACI vencido (no apto vuelo internacional).");
  if (funcReq === "INST_VFR" && hasExpired("IV")) errors.push("Restricción funcional: Habilitación IV vencida.");
  if (funcReq === "INST_IFR" && hasExpired("IVI")) errors.push("Restricción funcional: Habilitación IVI vencida.");
  if (funcReq === "EXAM" && hasExpired("IE")) errors.push("Restricción funcional: Habilitación IE vencida.");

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
      [st.min90d, DAN135.MAX_90D_MIN, "90 días (270 h)"]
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
        const desc = calcRequiredRestBreakdown(Math.round((finMs - presentationMs) / 60000));
        const liberaMs = finMs + desc.totalUnavailableMin * 60000;
        if (siguiente.startMs < liberaMs) {
          errors.push(`Descanso insuficiente antes del POV ${siguiente.pov}: tras este vuelo queda libre a las ${formatCltDateTime(liberaMs)} (${desc.tableH} h + 60 min de traslado).`);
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
