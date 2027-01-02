const SUPER_ADMIN_PIN = "41544";
const OWNER_PHONE = "5363139145";
const OWNER_CARD = "9212-1299-7180-2139";
const ADMIN_ONLY_PIN = "1544";
const CARD_NUMBER = "9212-1299-7180-2139";
const DEFAULT_HERO = "1798409224890.jpg";
const APP_ICON = "1000066179.jpg";
const DEFAULT_BARBER_PHOTO = "1798409224890.jpg";

// Configura Supabase si deseas sincronización en la nube
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const cloud = (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// Configura Web Push si tienes backend
const PUSH_API_BASE = "https://ars-push.adenisrs2641544.workers.dev";
const VAPID_PUBLIC_KEY = "BGhGLp-aAstIzArT75AhTzHgBNk8VKzVNCxteXqFacBDk5djuOf2Bh5GE9ER-gKPa6hWaZueiehv_0kJpt4JqpQ";

const AUTH_USERS_KEY = "app_auth_users_v1";
const AUTH_SESSION_KEY = "app_auth_session_v1";
const BARBER_PHOTO_KEY = "ab_barber_photo";
const NOTIF_PREFS_KEY = "ab_notif_prefs";

const DEFAULT_SETTINGS = {
  shopName: "ADENIS R.S BARBER",
  phone: OWNER_PHONE,
  municipality: "Guáimaro",
  homeFee: 1000,
  deliveryFee: 200,
  weekText: "Lunes a Sábado: 8:00 AM – 12:00 PM | 1:00 PM – 6:00 PM",
  sunText: "Domingos: 9:00 AM – 2:00 PM",
  lunchNote: "Nota: Descanso de 12:00 PM a 1:00 PM para el almuerzo (por un extra se trabaja sin descanso).",
  heroImg: ""
};

const DEFAULT_NOTIF_PREFS = { bookings: true, orders: true, reminders: true };

const DEFAULT_SERVICES = [
  { id: "rizos", name: "Definición de Rizos", category: "Cortes", price: 1000, mins: 45, img: "" },
  { id: "machimbrado_normal", name: "Machimbrado normal", category: "Cortes", price: 1000, mins: 45, img: "" },
  { id: "machimbrado_tupido", name: "Machimbrado tupido", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "dominicano", name: "Dominicano", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "mohicano", name: "Mohicano", category: "Cortes", price: 1200, mins: 45, img: "" },
  { id: "normal", name: "Corte Normal", category: "Cortes", price: 500, mins: 30, img: "" },
  { id: "numero_parejo", name: "Número parejo", category: "Cortes", price: 200, mins: 20, img: "" },
  { id: "barba", name: "Barba", category: "Barba/Cejas", price: 300, mins: 15, img: "" },
  { id: "ceja", name: "Ceja", category: "Barba/Cejas", price: 200, mins: 10, img: "" },
  { id: "diseno", name: "Diseño", category: "Barba/Cejas", price: 300, mins: 15, img: "" },
  { id: "combo_corte_barba", name: "Combo: Corte + Barba + Cejas", category: "Combos", price: 1300, mins: 60, img: "" }
];

const DEFAULT_PRODUCTS = [
  { id: "peines_guia", name: "Peines guía", category: "Herramientas", desc: "Juego de guías para degradados.", price: 2000, img: "" },
  { id: "barberito", name: "Barberito", category: "Herramientas", desc: "Navaja/perfilador para detalles.", price: 3000, img: "" },
  { id: "tijeras_doradas", name: "Tijeras doradas", category: "Herramientas", desc: "Corte y entresacado de precisión.", price: 10000, img: "" },
  { id: "sacudidor", name: "Sacudidor", category: "Herramientas", desc: "Limpia restos de cabello al instante.", price: 5000, img: "" },
  { id: "atomizador", name: "Atomizador", category: "Herramientas", desc: "Bruma fina para humedecer.", price: 2500, img: "" },
  { id: "cepillo", name: "Cepillo", category: "Herramientas", desc: "Cepillo de barbería para acabado.", price: 1800, img: "" },
  { id: "cera_polvo", name: "Cera en polvo", category: "Cuidado", desc: "Volumen y textura sin brillo.", price: 1800, img: "" },
  { id: "gel", name: "Gel", category: "Cuidado", desc: "Fijación firme para peinados.", price: 2300, img: "" }
];

const VALID_PAGES = ["inicio", "avisos", "fidelidad", "agenda", "citas", "tienda", "galeria", "ajustes"];
let pageHistory = ["inicio"];
let activePage = "inicio";
let pendingRescheduleId = null;

const getStore = (k, def) => { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : def; } catch { return def; } };
const setStore = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { showToast("Almacenamiento lleno."); return false; } };
const escapeHtml = (str = "") => String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const normalizePhone = (raw = "") => { const s = String(raw).trim(); if (s.includes("@")) return ""; const d = s.replace(/\D/g, ""); return d ? (d.startsWith("53") ? d : "53" + d) : ""; };
const normalizeContact = (val = "") => String(val).trim().toLowerCase().replace(/\s+/g, "");
const sanitizeImgUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const u = url.trim();
  if (u.startsWith("data:image/") || u.startsWith("https://") || u === DEFAULT_HERO || u === APP_ICON || u === DEFAULT_BARBER_PHOTO || /^\.\/[\w./-]+\.(jpg|jpeg|png|webp)$/i.test(u)) return u;
  return "";
};
const slotToMinutes = (slot = "00:00") => { const [h, m] = String(slot).split(":").map(Number); return (h || 0) * 60 + (m || 0); };
function formatDateLocalISO(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function getLocalTodayISO() { return formatDateLocalISO(new Date()); }
function addDaysISO(days) { const d = new Date(); d.setDate(d.getDate() + days); return formatDateLocalISO(d); }
function daysRemaining(isoDate) { const now = new Date(); now.setHours(0,0,0,0); return Math.ceil((new Date(isoDate + "T00:00:00") - now) / 86400000); }
function formatSlot12h(slot = "") { const [hStr, mStr = "00"] = String(slot).split(":"); const h = parseInt(hStr, 10); return Number.isNaN(h) ? slot : `${h % 12 === 0 ? 12 : h % 12}:${mStr} ${h >= 12 ? "PM" : "AM"}`; }
function showToast(msg) { const el = document.getElementById("toast"); el.textContent = msg; el.style.display = "block"; clearTimeout(showToast._t); showToast._t = setTimeout(() => { el.style.display = "none"; }, 2600); }

async function cloudSave(table, id, data) { if (!cloud) return; const { error } = await cloud.from(table).upsert({ id: String(id), data }, { onConflict: "id" }); if (error) console.warn("Supabase:", table, error.message); }
async function cloudDelete(table, id) { if (!cloud) return; const { error } = await cloud.from(table).delete().eq("id", String(id)); if (error) console.warn("Supabase delete:", table, error.message); }

/* ===== COMPRESIÓN DE IMÁGENES ===== */
function compressImageFile(file, maxSide = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagen inválida."));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext("2d
