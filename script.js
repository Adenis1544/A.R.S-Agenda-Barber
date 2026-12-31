const SUPER_ADMIN_PIN = "41544";
const OWNER_PHONE = "5363139145";
const OWNER_CARD = "9212-1299-7180-2139";

const ADMIN_PIN = "1544";
const CARD_NUMBER = "9212-1299-7180-2139";
const DEFAULT_HERO = "1798409224890.jpg";
const APP_ICON = "1000066179.jpg";

// Claves de Supabase ya configuradas
const SUPABASE_URL = "https://ubrtcolzsriuhwqsuljq.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_Zf9WovqBGMONLRj4dS-RCQ__eOMhjFv";
const cloud = (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase)
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const DEFAULT_SETTINGS = {
  shopName: "ADENIS R.S BARBER",
  phone: "5363139145",
  municipality: "Guáimaro",
  homeFee: 1000,
  deliveryFee: 200,
  weekText: "Lunes a Sábado: 8:00 AM – 12:00 PM | 1:00 PM – 6:00 PM",
  sunText: "Domingos: 9:00 AM – 2:00 PM",
  lunchNote: "Nota: Descanso de 12:00 PM a 1:00 PM para el almuerzo (por un extra se trabaja sin descanso).",
  heroImg: ""
};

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

function openPage(page, pushHistory = true) {
  const target = VALID_PAGES.includes(page) ? page : "inicio";
  if (pushHistory && target !== activePage) {
    pageHistory.push(target);
  }
  activePage = target;

  document.querySelectorAll(".page-view").forEach((el) => {
    el.classList.toggle("active", el.id === `page-${target}`);
  });

  document.querySelectorAll(".bottom-nav .bnav-btn").forEach((btn) => {
    const tab = btn.dataset.tab;
    const isActive = tab === target || (target === "avisos" && tab === "inicio");
    btn.classList.toggle("active", isActive);
  });

  const backBtn = document.getElementById("backPageBtn");
  if (backBtn) backBtn.style.display = target === "inicio" ? "none" : "inline-flex";

  if (window.location.hash !== `#${target}`) {
    history.replaceState(null, "", `#${target}`);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goBackPage() {
  if (pageHistory.length > 1) {
    pageHistory.pop();
    const prev = pageHistory[pageHistory.length - 1] || "inicio";
    openPage(prev, false);
  } else {
    openPage("inicio", false);
  }
}

window.addEventListener("hashchange", () => {
  const hashPage = window.location.hash.replace("#", "");
  if (VALID_PAGES.includes(hashPage) && hashPage !== activePage) {
    openPage(hashPage, true);
  }
});

function sanitizeImgUrl(url) {
  if (!url || typeof url !== "string") return "";
  const u = url.trim();
  if (u.startsWith("data:image/") || u.startsWith("https://") || u === DEFAULT_HERO || u === APP_ICON || /^\.\/[\w./-]+\.(jpg|jpeg|png|webp)$/i.test(u)) return u;
  return "";
}

// Estado en memoria (sin localStorage)
const memoryStore = new Map();
const getStore = (k, def) => (memoryStore.has(k) ? memoryStore.get(k) : def);
const setStore = (k, v) => { memoryStore.set(k, v); return true; };

async function cloudSave(table, id, data) {
  if (!cloud) return;
  const { error } = await cloud.from(table).upsert({ id: String(id), data }, { onConflict: "id" });
  if (error) {
    console.warn("Supabase error:", table, error.message);
    showToast("Error guardando en Supabase.");
  }
}

async function cloudDelete(table, id) {
  if (!cloud) return;
  const { error } = await cloud.from(table).delete().eq("id", String(id));
  if (error) {
    console.warn("Supabase delete error:", table, error.message);
    showToast("Error borrando en Supabase.");
  }
}

function formatDateLocalISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function getLocalTodayISO() { return formatDateLocalISO(new Date()); }
function addDaysISO(days) { const d = new Date(); d.setDate(d.getDate() + days); return formatDateLocalISO(d); }
function daysRemaining(isoDate) {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const exp = new Date(isoDate + "T00:00:00");
  return Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
}
function slotToMinutes(slot = "00:00") { const [h, m] = String(slot).split(":").map(Number); return (h || 0) * 60 + (m || 0); }

let barbers = getStore("ab_barbers", [
  { id: "owner", name: "ADENIS R.S BARBER (Dueño)", phone: OWNER_PHONE, pin: ADMIN_PIN, planName: "Dueño / Ilimitado", expiresAt: "2099-12-31", isOwner: true }
]);
let currentBarberSession = null;
let pendingRescheduleId = null;

function toggleSideMenu(open) {
  document.getElementById("sideMenu").classList.toggle("open", open);
  document.getElementById("menuOverlay").classList.toggle("show", open);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { toggleSideMenu(false); closeLightbox(); closeRegisterBarber(); closeAdmin(); closeSuperAdmin(); }
});
["lightboxModal", "registerBarberModal", "adminModal", "superAdminModal"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", (e) => { if (e.target === el) el.style.display = "none"; });
});

function getAutoSiteUrl() {
  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    const cleanPath = window.location.pathname.replace(/index\.html$/i, "");
    return `${window.location.origin}${cleanPath}`;
  }
  return "";
}

let publicPageCfg = getStore("ab_public_page", {
  url: "",
  isPublic: false
});

function getEffectivePublicUrl() {
  const custom = (publicPageCfg.url || "").trim();
  if (custom && !custom.includes("bryonixa.workers.dev")) return custom;
  return getAutoSiteUrl() || window.location.href;
}

function renderPublicPageCard() {
  const urlEl = document.getElementById("ppUrlText");
  const statusBadge = document.getElementById("ppStatusBadge");
  const statusText = document.getElementById("ppStatusText");
  const customInput = document.getElementById("ppCustomUrl");
  const toggle = document.getElementById("ppIsPublicToggle");

  if (!urlEl || !statusBadge || !statusText) return;
  const effectiveUrl = getEffectivePublicUrl();
  urlEl.textContent = effectiveUrl;
  statusBadge.classList.toggle("online", !!publicPageCfg.isPublic);
  statusText.textContent = publicPageCfg.isPublic ? "Disponible al público" : "No disponible al público";

  if (customInput) customInput.value = (publicPageCfg.url && !publicPageCfg.url.includes("bryonixa.workers.dev")) ? publicPageCfg.url : "";
  if (toggle) toggle.checked = !!publicPageCfg.isPublic;
}

function copyPublicUrl() {
  const url = getEffectivePublicUrl();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).catch(() => {});
    showToast("Enlace copiado al portapapeles.");
  } else {
    prompt("Copia este enlace:", url);
  }
}

function openPublicQR() {
  const container = document.getElementById("ppQrContainer");
  const img = document.getElementById("ppQrImg");
  if (!container || !img) return;
  if (container.style.display === "block") {
    container.style.display = "none";
    return;
  }
  const targetUrl = getEffectivePublicUrl();
  img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(targetUrl)}`;
  container.style.display = "block";
}

function togglePublicConfig() {
  const box = document.getElementById("ppConfigBox");
  if (!box) return;
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function savePublicPageConfig() {
  const urlVal = (document.getElementById("ppCustomUrl")?.value || "").trim();
  const isPub = !!document.getElementById("ppIsPublicToggle")?.checked;
  if (!urlVal) {
    publicPageCfg.url = "";
  } else if (urlVal.startsWith("https://") || urlVal.startsWith("http://")) {
    publicPageCfg.url = urlVal;
  } else {
    return showToast("El enlace debe empezar con https:// o http://");
  }
  publicPageCfg.isPublic = isPub;
  setStore("ab_public_page", publicPageCfg);
  renderPublicPageCard();
  togglePublicConfig();
  showToast("Configuración de página pública guardada (en memoria).");
}

async function sharePage() {
  const url = getEffectivePublicUrl();
  toggleSideMenu(false);
  if (navigator.share) { try { await navigator.share({ title: settings.shopName, text: `Agenda tu cita en ${settings.shopName}:`, url }); return; } catch (_) {} }
  if (navigator.clipboard) { navigator.clipboard.writeText(url).catch(() => {}); showToast("Enlace copiado para compartir."); }
  else prompt("Copia este enlace para compartir:", url);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("service-worker.js").catch(() => {}); });
}

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; });
function downloadApp() {
  toggleSideMenu(false);
  if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(() => { deferredPrompt = null; }); }
  else alert("Para instalar la app en tu móvil:\n• Android (Chrome): 3 puntos > 'Instalar aplicación'.\n• iPhone (Safari): Compartir > 'Agregar a inicio'.");
}

function buildTimeSlotsForDate(dateStr) {
  if (!dateStr) return [];
  const d = new Date(dateStr + "T12:00:00");
  const isSunday = d.getDay() === 0;
  const slots = [];
  const fmt = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  if (isSunday) { for (let m = 9 * 60; m < 14 * 60; m += 30) slots.push(fmt(m)); }
  else {
    for (let m = 8 * 60; m < 12 * 60; m += 30) slots.push(fmt(m));
    for (let m = 13 * 60; m < 18 * 60; m += 30) slots.push(fmt(m));
  }
  return slots;
}

const escapeHtml = (str = "") => String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const normalizePhone = (raw = "") => { const digits = String(raw).replace(/\D/g, ""); return digits ? (digits.startsWith("53") ? digits : "53" + digits) : ""; };
function formatSlot12h(slot = "") {
  const [hStr, mStr = "00"] = String(slot).split(":");
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return slot;
  return `${h % 12 === 0 ? 12 : h % 12}:${mStr} ${h >= 12 ? "PM" : "AM"}`;
}
function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg; el.style.display = "block";
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.style.display = "none"; }, 2800);
}

let settings = { ...DEFAULT_SETTINGS, ...getStore("ab_settings", DEFAULT_SETTINGS) };
let services = getStore("ab_services", DEFAULT_SERVICES).map(s => ({ category: "Cortes", img: "", ...s, img: sanitizeImgUrl(s.img) }));
let bookings = getStore("ab_bookings", []);
let orders = getStore("ab_orders", []);
let expenses = getStore("ab_expenses", []);
let pausedDates = getStore("ab_paused", []);
let gallery = getStore("ab_gallery", []).map(sanitizeImgUrl).filter(Boolean);
let products = getStore("ab_products", DEFAULT_PRODUCTS).map(p => ({ category: "Herramientas", img: "", ...p, img: sanitizeImgUrl(p.img) }));
let reviews = getStore("ab_reviews", [{ id: "rev_1", name: "Carlos M.", stars: 5, text: "Excelente atención y el machimbrado queda brutal." }]);

let selectedServices = [], selectedLocation = "local", selectedTime = "", selectedPayment = "Efectivo";
let activeServiceFilter = "Todos", activeShopFilter = "Todos", cart = [], lastLoyaltyChecked = null;

const todayStr = getLocalTodayISO();
const dateInput = document.getElementById("bookingDate");
dateInput.min = todayStr; dateInput.value = todayStr;
document.getElementById("pauseDateInput").value = todayStr;

function updateNotifCounters() {
  const unread = bookings.filter((b) => b.status === "Pendiente").length;
  const badge = document.getElementById("topbarNotifCount");
  const sub = document.getElementById("unreadBookingsCount");
  if (badge) badge.textContent = String(unread || 1);
  if (sub) sub.textContent = unread === 1 ? "1 pendiente" : `${unread} pendientes`;
}

function applySettingsToUI() {
  const shopName = settings.shopName || DEFAULT_SETTINGS.shopName;
  document.title = `${shopName} | Agenda tu Cita`;
  document.getElementById("topbarBrand").textContent = shopName;
  document.getElementById("footerBrand").textContent = shopName;
  const hero = document.getElementById("heroImg");
  hero.src = sanitizeImgUrl(settings.heroImg) || DEFAULT_HERO;
  hero.onerror = () => { if (!hero.src.endsWith(DEFAULT_HERO)) hero.src = DEFAULT_HERO; };
  document.getElementById("homeFeeLabel").textContent = settings.homeFee;
  document.getElementById("homeMuniLabel").textContent = settings.municipality;
  document.getElementById("municipalityLabel").textContent = settings.municipality;
  document.getElementById("shopMuniConfirm").textContent = settings.municipality;
  document.getElementById("deliveryFeeLabel").textContent = settings.deliveryFee + " CUP";
  document.getElementById("footerPhone").textContent = "+" + settings.phone;
  document.getElementById("lateWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent("Hola, te aviso sobre mi cita de hoy (estoy llegando tarde / necesito reagendar).")}`;
  document.getElementById("mapsLink").href = `https://maps.google.com/?q=${encodeURIComponent(settings.municipality + " Cuba")}`;
  document.getElementById("scheduleDisplay").innerHTML = `<strong>${escapeHtml(settings.weekText)}</strong><br/><strong>${escapeHtml(settings.sunText)}</strong>`;
  document.getElementById("lunchNoteDisplay").textContent = settings.lunchNote;
}

async function syncFromSupabase() {
  if (!cloud) return;
  const [stg, srv, prd, bk, ord, rev, brb] = await Promise.all([
    cloud.from("settings").select("data").eq("id", "1").maybeSingle(),
    cloud.from("services").select("data"),
    cloud.from("products").select("data"),
    cloud.from("bookings").select("data"),
    cloud.from("orders").select("data"),
    cloud.from("reviews").select("data"),
    cloud.from("barbers").select("data")
  ]);
  if (stg.data?.data) { settings = { ...DEFAULT_SETTINGS, ...stg.data.data }; setStore("ab_settings", settings); }
  if (srv.data?.length) { services = srv.data.map(r => r.data); setStore("ab_services", services); }
  if (prd.data?.length) { products = prd.data.map(r => r.data); setStore("ab_products", products); }
  if (bk.data) { bookings = bk.data.map(r => r.data); setStore("ab_bookings", bookings); }
  if (ord.data) { orders = ord.data.map(r => r.data); setStore("ab_orders", orders); }
  if (rev.data) { reviews = rev.data.map(r => r.data); setStore("ab_reviews", reviews); }
  if (brb.data?.length) { barbers = brb.data.map(r => r.data); setStore("ab_barbers", barbers); }
  applySettingsToUI(); renderServices(); renderShop(); renderReviews(); updateNotifCounters();
}

function openRegisterBarberModal() { document.getElementById("registerBarberModal").style.display = "flex"; }
function closeRegisterBarber() { document.getElementById("registerBarberModal").style.display = "none"; }
function registerNewBarber() {
  const name = document.getElementById("regShopName").value.trim();
  const phone = normalizePhone(document.getElementById("regPhone").value);
  const pin = document.getElementById("regPin").value.trim();
  if (!name || phone.length < 10 || pin.length < 4) return showToast("Completa nombre, WhatsApp y PIN de al menos 4 dígitos.");
  if (barbers.some(b => b.pin === pin)) return showToast("Ese PIN ya está en uso.");
  const b = { id: "b_" + Date.now(), name, phone, pin, planName: "Mes de Prueba Gratis", expiresAt: addDaysISO(30), isOwner: false };
  barbers.push(b); setStore("ab_barbers", barbers); cloudSave("barbers", b.id, b);
  closeRegisterBarber();
  document.getElementById("regShopName").value = ""; document.getElementById("regPhone").value = ""; document.getElementById("regPin").value = "";
  showToast(`¡Cuenta creada! Tienes 30 días gratis. Entra con tu PIN: ${pin}`);
}

function changeHeroPhoto(e) {
  const file = e.target.files[0]; if (!file) return;
  if (file.size > 1.5 * 1024 * 1024) { e.target.value = ""; return showToast("Usa una imagen menor a 1.5 MB."); }
  const r = new FileReader();
  r.onload = ev => {
    settings.heroImg = sanitizeImgUrl(ev.target.result);
    if (setStore("ab_settings", settings)) { cloudSave("settings", "1", settings); applySettingsToUI(); showToast("Portada actualizada."); }
    e.target.value = "";
  };
  r.readAsDataURL(file);
}
function resetHeroPhoto() { settings.heroImg = ""; setStore("ab_settings", settings); cloudSave("settings", "1", settings); applySettingsToUI(); showToast("Portada restaurada."); }

function copyOwnerCard() { if (navigator.clipboard) navigator.clipboard.writeText(OWNER_CARD).catch(() => {}); showToast("Tarjeta copiada: " + OWNER_CARD); }
function selectPlanToPay(planName, price, days) {
  const barber = currentBarberSession;
  const msg = `Hola Adenis, quiero renovar mi plan en la app:\n• Barbería: ${barber ? barber.name : "N/A"}\n• Plan: ${planName} (${days} días)\n• Monto: ${price} CUP\n• Tarjeta: ${OWNER_CARD}`;
  window.open(`https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
}

function openSuperAdminModal() {
  const pin = prompt("Ingresa el PIN de Super Administrador:");
  if (pin === SUPER_ADMIN_PIN) { document.getElementById("superAdminModal").style.display = "flex"; renderSuperAdmin(); }
  else if (pin !== null) showToast("Acceso denegado.");
}
function closeSuperAdmin() { document.getElementById("superAdminModal").style.display = "none"; }
function renderSuperAdmin() {
  const list = document.getElementById("superAdminBarbersList");
  list.innerHTML = barbers.map(b => {
    const days = b.isOwner ? "∞" : daysRemaining(b.expiresAt);
    const expired = !b.isOwner && days < 0;
    const badge = b.isOwner ? `<span class="badge badge-loyal">DUEÑO</span>` : expired ? `<span class="badge badge-canc">VENCIDO</span>` : `<span class="badge badge-conf">${days} días</span>`;
    return `<div class="admin-item"><div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(b.name)}</strong>${badge}</div><div style="font-size:0.78rem;color:var(--muted);">WA: ${escapeHtml(b.phone)} | PIN: <strong>${escapeHtml(b.pin)}</strong><br/>Plan: ${escapeHtml(b.planName)} | Vence: ${escapeHtml(b.expiresAt)}</div>${b.isOwner ? "" : `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;"><button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}',7,'1 Semana')">+7d</button><button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}',30,'1 Mes')">+30d</button><button class="btn btn-gold" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}',365,'1 Año')">+1 año</button><button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;color:#f87171;" onclick="deleteBarber('${b.id}')">Borrar</button></div>`}</div>`;
  }).join("");
}
function extendBarberPlan(id, days, label) {
  const b = barbers.find(x => x.id === id); if (!b) return;
  const base = daysRemaining(b.expiresAt) > 0 ? new Date(b.expiresAt + "T00:00:00") : new Date();
  base.setDate(base.getDate() + days);
  b.expiresAt = formatDateLocalISO(base); b.planName = label;
  setStore("ab_barbers", barbers); cloudSave("barbers", b.id, b); renderSuperAdmin(); showToast("Plan activado.");
}
function deleteBarber(id) {
  if (!confirm("¿Eliminar este barbero?")) return;
  barbers = barbers.filter(x => x.id !== id); setStore("ab_barbers", barbers); cloudDelete("barbers", id); renderSuperAdmin();
}

function getClientCutCount(phoneRaw) { const p = normalizePhone(phoneRaw); return p ? bookings.filter(b => normalizePhone(b.phone) === p && b.status === "Completada").length : 0; }
function getLoyaltyInfo(phoneRaw) {
  const count = getClientCutCount(phoneRaw);
  const stampsInCycle = count === 0 ? 0 : (count % 10 === 0 ? 10 : count % 10);
  const nextCutNumber = count + 1, nextMod = nextCutNumber % 10;
  let discountRate = 0, upcomingNotice = "";
  if (nextMod === 0) { discountRate = 1; upcomingNotice = "👑 ¡Tu próximo corte (10.º) es GRATIS!"; }
  else if (nextMod === 5) { discountRate = 0.5; upcomingNotice = "🎉 ¡Tu próximo corte (5.º) tiene 50% OFF!"; }
  return { count, stampsInCycle, nextCutNumber, nextMod, discountRate, upcomingNotice };
}
function renderLoyaltyStamps(stampsInCycle = 0) {
  let html = "";
  for (let i = 1; i <= 10; i++) {
    const label = i === 5 ? "50%" : i === 10 ? "FREE" : i;
    html += `<div class="stamp ${i <= stampsInCycle ? "filled" : ""} ${i === 5 ? "prize5" : ""} ${i === 10 ? "prize10" : ""}"><i class="fas ${i === 10 ? "fa-gift" : i === 5 ? "fa-percent" : "fa-cut"}"></i><span>${label}</span></div>`;
  }
  document.getElementById("loyaltyStamps").innerHTML = html;
}
function checkLoyaltyPublic() {
  const norm = normalizePhone(document.getElementById("loyaltyPhoneInput").value);
  if (!norm) return showToast("Escribe tu número de WhatsApp.");
  const info = getLoyaltyInfo(norm); lastLoyaltyChecked = { phone: norm, ...info };
  renderLoyaltyStamps(info.stampsInCycle);
  document.getElementById("shareLoyaltyBtn").style.display = "inline-flex";
  const el = document.getElementById("loyaltyStatusMsg");
  if (info.count === 0) el.textContent = "Aún no tienes cortes completados.";
  else if (info.nextMod === 0) el.innerHTML = `<strong style="color:var(--gold)">¡Tu próximo corte (10.º) es GRATIS!</strong>`;
  else if (info.nextMod === 5) el.innerHTML = `<strong style="color:var(--gold)">¡Tu próximo corte (5.º) tiene 50% de descuento!</strong>`;
  else el.textContent = `Llevas ${info.count} corte(s) (${info.stampsInCycle}/10).`;
}
function shareLoyaltyCard() {
  if (!lastLoyaltyChecked) return;
  const shareUrl = getEffectivePublicUrl();
  window.open(`https://wa.me/?text=${encodeURIComponent(`👑 Mi tarjeta en ${settings.shopName}: ${lastLoyaltyChecked.stampsInCycle}/10 sellos. ${shareUrl}`)}`, "_blank", "noopener");
}

function setServiceFilter(cat, btn) { activeServiceFilter = cat; document.querySelectorAll("#serviceFilterTabs .filter-tab").forEach(b => b.classList.remove("active")); btn.classList.add("active"); renderServices(); }
function renderServices() {
  const box = document.getElementById("servicesList");
  const filtered = activeServiceFilter === "Todos" ? services : services.filter(s => (s.category || "Cortes") === activeServiceFilter);
  if (!filtered.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.86rem;">Sin servicios.</div>`; updateTotals(); return; }
  box.innerHTML = filtered.map(s => {
    const checked = selectedServices.includes(s.id);
    const thumb = s.img ? `<img class="service-thumb" src="${s.img}" alt="${escapeHtml(s.name)}" />` : `<div class="service-thumb service-thumb-placeholder"><i class="fas fa-cut"></i></div>`;
    return `<div class="service-item ${checked ? "selected" : ""}" onclick="toggleService('${s.id}')"><div class="service-left"><input type="checkbox" ${checked ? "checked" : ""} />${thumb}<div><div class="service-name">${escapeHtml(s.name)}</div><div class="service-meta">${escapeHtml(s.category || "Cortes")} • ${s.mins} min</div></div></div><div class="service-price">${s.price} CUP</div></div>`;
  }).join("");
  updateTotals();
}
function toggleService(id) { selectedServices = selectedServices.includes(id) ? selectedServices.filter(x => x !== id) : [...selectedServices, id]; renderServices(); }
function selectLocation(loc) {
  selectedLocation = loc;
  document.getElementById("locLocalBtn").classList.toggle("active", loc === "local");
  document.getElementById("locHomeBtn").classList.toggle("active", loc === "domicilio");
  document.getElementById("homeAddressWrap").style.display = loc === "domicilio" ? "block" : "none";
  updateTotals();
}
function getSelectedServicesSummary() {
  const chosen = services.filter(s => selectedServices.includes(s.id));
  const serviceTotal = chosen.reduce((a, b) => a + b.price, 0);
  const homeFee = selectedLocation === "domicilio" ? Number(settings.homeFee) : 0;
  return { chosen, names: chosen.map(s => s.name), serviceTotal, homeFee, total: serviceTotal + homeFee, mins: chosen.reduce((a, b) => a + b.mins, 0) };
}
function updateTotals() { const { total, mins } = getSelectedServicesSummary(); document.getElementById("totalPrice").textContent = total + " CUP"; document.getElementById("totalTime").textContent = mins + " min"; previewLoyaltyDiscount(); }
function previewLoyaltyDiscount() {
  const phone = normalizePhone(document.getElementById("clientPhone")?.value || "");
  const el = document.getElementById("bookingLoyaltyPreview");
  if (!el || !phone || phone.length < 10) { if (el) el.style.display = "none"; return; }
  const info = getLoyaltyInfo(phone); const { serviceTotal, homeFee } = getSelectedServicesSummary();
  if (!info.discountRate || serviceTotal <= 0) { el.style.display = "none"; return; }
  const disc = Math.round(serviceTotal * info.discountRate);
  el.innerHTML = `${escapeHtml(info.upcomingNotice)}<br/>Descuento: <strong>-${disc} CUP</strong> → Total: <strong>${serviceTotal - disc + homeFee} CUP</strong>`;
  el.style.display = "block";
}
function goToStep(step) {
  if (step === 2 && !selectedServices.length) return showToast("Selecciona al menos un servicio.");
  if (step === 3 && !selectedTime) return showToast("Selecciona un horario.");
  document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".step-pill").forEach((p, i) => p.classList.toggle("active", i < step));
  document.getElementById("step" + step).classList.add("active");
  if (step === 2) renderTimes();
  if (step === 3) previewLoyaltyDiscount();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function isSlotOverlapping(date, slotTime, durationMins, ignoreId = null) {
  const start = slotToMinutes(slotTime), end = start + Math.max(15, durationMins);
  return bookings.filter(b => b.date === date && b.status !== "Cancelada" && b.id !== ignoreId)
    .some(b => { const bs = slotToMinutes(b.time), be = bs + (Number(b.mins) || 45); return start < be && end > bs; });
}
function renderTimes() {
  const date = dateInput.value, isPaused = pausedDates.includes(date);
  document.getElementById("dayClosedNotice").style.display = isPaused ? "block" : "none";
  const grid = document.getElementById("timeGrid");
  if (isPaused) { grid.innerHTML = ""; selectedTime = ""; return; }
  const { mins } = getSelectedServicesSummary();
  grid.innerHTML = buildTimeSlotsForDate(date).map(t => {
    const disabled = isSlotOverlapping(date, t, mins, pendingRescheduleId);
    return `<button type="button" class="time-btn ${selectedTime === t && !disabled ? "selected" : ""}" ${disabled ? "disabled" : ""} onclick="pickTime('${t}')">${formatSlot12h(t)}</button>`;
  }).join("");
}
function pickTime(t) { selectedTime = t; renderTimes(); }
function selectPayment(m) {
  selectedPayment = m;
  document.getElementById("payCashBtn").classList.toggle("active", m === "Efectivo");
  document.getElementById("payTransBtn").classList.toggle("active", m === "Transferencia");
  document.getElementById("transferBox").style.display = m === "Transferencia" ? "block" : "none";
}
function copyCard() { if (navigator.clipboard) navigator.clipboard.writeText(CARD_NUMBER).catch(() => {}); showToast("Tarjeta copiada."); }
function repeatLastBooking() {
  const phone = normalizePhone(document.getElementById("clientPhone").value);
  const prev = [...bookings].reverse().find(b => normalizePhone(b.phone) === phone);
  if (!prev) return showToast("No hay citas previas.");
  document.getElementById("clientName").value = prev.name;
  document.getElementById("clientType").value = prev.clientType || "Adulto";
  selectedServices = (prev.serviceIds || []).filter(id => services.some(s => s.id === id));
  selectLocation(prev.location || "local");
  if (prev.location === "domicilio" && prev.homeAddress) document.getElementById("homeAddress").value = prev.homeAddress;
  renderServices(); showToast("Datos cargados.");
}

function submitBooking() {
  const name = document.getElementById("clientName").value.trim();
  const phone = normalizePhone(document.getElementById("clientPhone").value);
  const date = dateInput.value, clientType = document.getElementById("clientType").value;
  const isHome = selectedLocation === "domicilio", homeAddress = (document.getElementById("homeAddress")?.value || "").trim();
  const { names, serviceTotal, homeFee, mins } = getSelectedServicesSummary();
  if (!selectedTime || pausedDates.includes(date) || isSlotOverlapping(date, selectedTime, mins, pendingRescheduleId)) return showToast("Horario no disponible.");
  if (!name || phone.length < 10) return showToast("Completa nombre y teléfono.");
  if (isHome && homeAddress.length < 6) return showToast("Indica tu dirección.");

  if (pendingRescheduleId) {
    const oldB = bookings.find(x => x.id === pendingRescheduleId);
    if (oldB) { oldB.status = "Cancelada"; cloudSave("bookings", oldB.id, oldB); }
    pendingRescheduleId = null;
  }

  const info = getLoyaltyInfo(phone), discountAmount = Math.round(serviceTotal * info.discountRate);
  const total = Math.max(0, serviceTotal - discountAmount) + homeFee, serviceNames = names.join(", "), timeLabel = formatSlot12h(selectedTime);
  const newBooking = {
    id: Date.now(), name, phone, clientType, date, time: selectedTime, serviceIds: [...selectedServices], services: serviceNames,
    location: selectedLocation, homeAddress: isHome ? homeAddress : "", subtotal: serviceTotal + homeFee, discountAmount, total, mins,
    payment: selectedPayment, status: "Pendiente"
  };
  bookings.push(newBooking); setStore("ab_bookings", bookings); cloudSave("bookings", newBooking.id, newBooking);
  updateNotifCounters();

  const noticeEl = document.getElementById("doneLoyaltyNotice");
  if (discountAmount > 0) { noticeEl.innerHTML = `${escapeHtml(info.upcomingNotice)}<br/>Descuento: <strong>-${discountAmount} CUP</strong>`; noticeEl.style.display = "block"; }
  else noticeEl.style.display = "none";

  let msg = `Hola, quiero agendar en ${settings.shopName}:\n• Cliente: ${name}\n• Día: ${date} • ${timeLabel}\n• Servicios: ${serviceNames}\n• Total: ${total} CUP (${selectedPayment})`;
  if (isHome) msg += `\n• Domicilio: ${homeAddress}`;
  document.getElementById("sendWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent(msg)}`;
  document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active"));
  document.getElementById("stepDone").classList.add("active");
}
function resetBooking() {
  pendingRescheduleId = null; selectedServices = []; selectedTime = "";
  selectLocation("local"); selectPayment("Efectivo");
  ["homeAddress", "clientName", "clientPhone"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
  renderServices(); goToStep(1);
}

function lookupClientBookings() {
  const phone = normalizePhone(document.getElementById("managePhoneInput").value);
  const box = document.getElementById("manageBookingsResult");
  if (!phone || phone.length < 10) return showToast("Número inválido.");
  const active = bookings.filter(b => normalizePhone(b.phone) === phone && (b.status === "Pendiente" || b.status === "Confirmada"));
  box.innerHTML = active.length ? active.map(b => `<div class="admin-item"><strong>${escapeHtml(b.date)} • ${escapeHtml(formatSlot12h(b.time))}</strong> — ${escapeHtml(b.services)} (${b.total} CUP)<div class="btn-row"><button type="button" class="btn btn-secondary" style="color:#f87171;" onclick="clientCancelBooking(${b.id})">Cancelar</button><button type="button" class="btn btn-gold" onclick="clientRescheduleBooking(${b.id})">Reagendar</button></div></div>`).join("") : `<div style="color:var(--muted);font-size:0.84rem;">Sin citas activas.</div>`;
}
function clientCancelBooking(id) {
  if (!confirm("¿Cancelar cita?")) return;
  const b = bookings.find(x => x.id === id); if (!b) return;
  b.status = "Cancelada"; setStore("ab_bookings", bookings); cloudSave("bookings", b.id, b);
  lookupClientBookings(); renderTimes(); updateNotifCounters(); showToast("Cita cancelada.");
}
function clientRescheduleBooking(id) {
  const b = bookings.find(x => x.id === id); if (!b) return;
  pendingRescheduleId = b.id; selectedServices = (b.serviceIds || []).filter(sid => services.some(s => s.id === sid));
  document.getElementById("clientName").value = b.name; document.getElementById("clientPhone").value = b.phone;
  selectLocation(b.location || "local"); dateInput.value = b.date >= todayStr ? b.date : todayStr;
  selectedTime = ""; renderServices(); openPage("agenda"); goToStep(2);
}

function setShopFilter(cat, btn) { activeShopFilter = cat; document.querySelectorAll("#shopFilterTabs .filter-tab").forEach(b => b.classList.remove("active")); btn.classList.add("active"); renderShop(); }
function renderShop() {
  const grid = document.getElementById("shopGrid");
  const filtered = activeShopFilter === "Todos" ? products : products.filter(p => (p.category || "Herramientas") === activeShopFilter);
  grid.innerHTML = filtered.length ? filtered.map(p => `<div class="product-card"><div>${p.img ? `<img class="product-img" src="${p.img}" alt="${escapeHtml(p.name)}" />` : `<div class="product-img" style="display:flex;align-items:center;justify-content:center;color:var(--muted);"><i class="fas fa-cut"></i></div>`}<div class="product-title" style="margin-top:6px;">${escapeHtml(p.name)}</div><div class="product-desc">${escapeHtml(p.desc)}</div></div><div><div class="product-price">${p.price} CUP</div><button class="btn btn-secondary" type="button" style="margin-top:6px;padding:8px;font-size:0.84rem;" onclick="addToCart('${p.id}')"><i class="fas fa-cart-plus"></i> Agregar</button></div></div>`).join("") : `<div style="grid-column:1/-1;color:var(--muted);">Sin productos.</div>`;
  renderCart();
}
function addToCart(id) { const prod = products.find(p => p.id === id); if (!prod) return; const item = cart.find(c => c.id === id); if (item) item.qty++; else cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 }); renderCart(); showToast("Agregado: " + prod.name); }
function changeQty(id, d) { const item = cart.find(c => c.id === id); if (!item) return; item.qty += d; if (item.qty <= 0) cart = cart.filter(c => c.id !== id); renderCart(); }
function renderCart() {
  const box = document.getElementById("cartItems"), subEl = document.getElementById("cartSubtotal"), totEl = document.getElementById("cartTotal");
  if (!cart.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.84rem;">Carrito vacío.</div>`; subEl.textContent = "0 CUP"; totEl.textContent = "0 CUP"; return; }
  const sub = cart.reduce((a, b) => a + b.price * b.qty, 0);
  box.innerHTML = cart.map(c => `<div class="cart-item"><div><strong>${escapeHtml(c.name)}</strong> (${c.price * c.qty} CUP)</div><div class="qty-controls"><button class="qty-btn" onclick="changeQty('${c.id}',-1)">-</button><span>${c.qty}</span><button class="qty-btn" onclick="changeQty('${c.id}',1)">+</button></div></div>`).join("");
  subEl.textContent = sub + " CUP"; totEl.textContent = (sub + Number(settings.deliveryFee)) + " CUP";
}
function sendShopOrder() {
  if (!cart.length) return showToast("Carrito vacío.");
  const buyerName = document.getElementById("shopName").value.trim(), buyerPhone = normalizePhone(document.getElementById("shopPhone").value);
  const address = document.getElementById("shopAddress").value.trim();
  if (!buyerName || buyerPhone.length < 10 || address.length < 6) return showToast("Completa nombre, teléfono y dirección.");
  if (!document.getElementById("shopConfirmLocal").checked) return showToast("Confirma el municipio.");
  const sub = cart.reduce((a, b) => a + b.price * b.qty, 0), total = sub + Number(settings.deliveryFee);
  const ord = { id: Date.now(), date: getLocalTodayISO(), buyerName, buyerPhone, address, items: cart.map(c => `${c.name} x${c.qty}`).join(", "), total, status: "Pendiente" };
  orders.push(ord); setStore("ab_orders", orders); cloudSave("orders", ord.id, ord);
  const msg = `Hola, pedido en ${settings.shopName}:\n${cart.map(c => `- ${c.name} x${c.qty}`).join("\n")}\nTotal: ${total} CUP\nCliente: ${buyerName}\nDir: ${address}`;
  window.open(`https://wa.me/${settings.phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  cart = []; renderCart(); showToast("Pedido registrado.");
}

function renderGallery() {
  const g = document.getElementById("galleryGrid");
  g.innerHTML = gallery.length ? gallery.map((src, idx) => `<img src="${src}" alt="Corte ${idx + 1}" onclick="openLightbox(${idx})">`).join("") : `<div style="grid-column:1/-1;text-align:center;color:var(--muted);">Sin fotos aún.</div>`;
}
function openLightbox(idx) { const src = gallery[idx]; if (!src) return; document.getElementById("lightboxImg").src = src; document.getElementById("lightboxModal").style.display = "flex"; }
function closeLightbox() { document.getElementById("lightboxModal").style.display = "none"; }
function requestStyleFromLightbox() { closeLightbox(); if (services.length && !selectedServices.length) selectedServices = [services[0].id]; renderServices(); openPage("agenda"); goToStep(1); }
function uploadPhoto(e) {
  const file = e.target.files[0]; if (!file || file.size > 1.5 * 1024 * 1024) return showToast("Foto máx 1.5 MB.");
  const r = new FileReader(); r.onload = ev => { const safe = sanitizeImgUrl(ev.target.result); if (safe) { gallery.unshift(safe); gallery = gallery.slice(0, 12); setStore("ab_gallery", gallery); renderGallery(); showToast("Foto subida (en memoria)."); } e.target.value = ""; }; r.readAsDataURL(file);
}

function renderReviews() { document.getElementById("reviewsList").innerHTML = reviews.map(r => `<div class="review-item"><div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(r.name)}</strong><span class="stars">${"★".repeat(r.stars)}</span></div><div style="font-size:0.85rem;color:var(--muted);">${escapeHtml(r.text)}</div></div>`).join(""); }
function addReview() {
  const name = document.getElementById("revName").value.trim(), text = document.getElementById("revText").value.trim(), stars = parseInt(document.getElementById("revStars").value, 10);
  if (!name || !text) return showToast("Completa reseña.");
  const id = "rev_" + Date.now();
  const rev = { id, name, stars, text }; reviews.unshift(rev); setStore("ab_reviews", reviews); cloudSave("reviews", id, rev);
  document.getElementById("revName").value = ""; document.getElementById("revText").value = ""; renderReviews();
}

function toggleBot() { const w = document.getElementById("botWindow"); w.style.display = w.style.display === "flex" ? "none" : "flex"; }
function sendBotMsg() {
  const inp = document.getElementById("botInput"), q = inp.value.trim(); if (!q) return;
  const box = document.getElementById("botMsgs");
  const u = document.createElement("div"); u.className = "msg user"; u.textContent = q; box.appendChild(u); inp.value = "";
  const ql = q.toLowerCase();
  let ans = "Agenda en la pestaña Agenda o pide en Tienda.";
  if (ql.includes("domicilio")) ans = `Domicilio: +${settings.homeFee} CUP en ${settings.municipality}.`;
  else if (ql.includes("fidelidad") || ql.includes("gratis")) ans = "5.º corte 50% OFF y 10.º GRATIS.";
  else if (ql.includes("hora")) ans = `${settings.weekText}. ${settings.sunText}.`;
  else if (ql.includes("pago")) ans = "Efectivo o Transferencia a " + CARD_NUMBER;
  setTimeout(() => { const b = document.createElement("div"); b.className = "msg bot"; b.textContent = ans; box.appendChild(b); box.scrollTop = box.scrollHeight; }, 200);
}

function openPinModal() {
  const pin = prompt("PIN de Barbero:"); if (pin === null) return;
  const found = barbers.find(b => b.pin === pin); if (!found) return showToast("PIN incorrecto.");
  currentBarberSession = found; document.getElementById("adminModal").style.display = "flex";
  updateSubscriptionBanner(found); loadSettingsIntoAdmin(); renderAdmin();
}
function closeAdmin() { document.getElementById("adminModal").style.display = "none"; }
function updateSubscriptionBanner(barber) {
  const banner = document.getElementById("subBanner"), content = document.getElementById("barberPanelContent");
  if (barber.isOwner) { banner.className = "sub-banner ok"; banner.innerHTML = `<i class="fas fa-crown"></i> Dueño (Ilimitado)`; content.style.display = "block"; return; }
  const days = daysRemaining(barber.expiresAt);
  banner.className = days < 0 ? "sub-banner err" : days <= 5 ? "sub-banner warn" : "sub-banner ok";
  banner.innerHTML = days < 0 ? `Plan vencido (${barber.expiresAt})` : `Plan: <strong>${escapeHtml(barber.planName)}</strong> • ${days} días`;
  content.style.display = days < 0 ? "none" : "block";
}
function loadSettingsIntoAdmin() {
  ["ShopName","Phone","Muni","HomeFee","DeliveryFee","WeekText","SunText","LunchNote"].forEach(k => {
    const map = { ShopName:"shopName", Phone:"phone", Muni:"municipality", HomeFee:"homeFee", DeliveryFee:"deliveryFee", WeekText:"weekText", SunText:"sunText", LunchNote:"lunchNote" };
    document.getElementById("cfg" + k).value = settings[map[k]];
  });
}
function saveSiteSettings() {
  settings.shopName = document.getElementById("cfgShopName").value.trim() || DEFAULT_SETTINGS.shopName;
  settings.phone = document.getElementById("cfgPhone").value.replace(/\D/g, "") || DEFAULT_SETTINGS.phone;
  settings.municipality = document.getElementById("cfgMuni").value.trim() || DEFAULT_SETTINGS.municipality;
  settings.homeFee = Math.max(0, parseInt(document.getElementById("cfgHomeFee").value, 10) || 0);
  settings.deliveryFee = Math.max(0, parseInt(document.getElementById("cfgDeliveryFee").value, 10) || 0);
  settings.weekText = document.getElementById("cfgWeekText").value.trim() || DEFAULT_SETTINGS.weekText;
  settings.sunText = document.getElementById("cfgSunText").value.trim() || DEFAULT_SETTINGS.sunText;
  settings.lunchNote = document.getElementById("cfgLunchNote").value.trim() || DEFAULT_SETTINGS.lunchNote;
  setStore("ab_settings", settings); cloudSave("settings", "1", settings); applySettingsToUI(); updateTotals(); renderCart(); showToast("Ajustes guardados.");
}

function adminSaveService() {
  const editId = document.getElementById("admSrvId").value.trim(), name = document.getElementById("admSrvName").value.trim();
  const price = parseInt(document.getElementById("admSrvPrice").value, 10), mins = parseInt(document.getElementById("admSrvMins").value, 10) || 30;
  const category = document.getElementById("admSrvCat").value || "Cortes", file = document.getElementById("admSrvPhoto").files[0];
  if (!name || price <= 0) return showToast("Datos inválidos.");
  const commit = (imgData) => {
    let target;
    if (editId) { target = services.find(s => s.id === editId); if (!target) return; target.name = name; target.price = price; target.mins = mins; target.category = category; if (imgData !== undefined) target.img = sanitizeImgUrl(imgData); }
    else { target = { id: "srv_" + Date.now(), name, category, price, mins, img: sanitizeImgUrl(imgData || "") }; services.unshift(target); }
    setStore("ab_services", services); cloudSave("services", target.id, target); adminCancelEditService(); renderServices(); renderAdminServices(); showToast("Servicio guardado.");
  };
  if (!file) return commit(editId ? undefined : "");
  const r = new FileReader(); r.onload = ev => commit(ev.target.result); r.readAsDataURL(file);
}
function adminEditService(id) { const s = services.find(x => x.id === id); if (!s) return; document.getElementById("admSrvId").value = s.id; document.getElementById("admSrvName").value = s.name; document.getElementById("admSrvPrice").value = s.price; document.getElementById("admSrvMins").value = s.mins; document.getElementById("admSrvCat").value = s.category || "Cortes"; document.getElementById("admSrvSubmitBtn").textContent = "Guardar cambios"; document.getElementById("admSrvCancelBtn").style.display = "inline-flex"; }
function adminCancelEditService() { ["admSrvId","admSrvName","admSrvPrice","admSrvMins","admSrvPhoto"].forEach(id => { document.getElementById(id).value = ""; }); document.getElementById("admSrvSubmitBtn").textContent = "Agregar servicio"; document.getElementById("admSrvCancelBtn").style.display = "none"; }
function adminDeleteService(id) { if (!confirm("¿Quitar?")) return; services = services.filter(s => s.id !== id); setStore("ab_services", services); cloudDelete("services", id); renderServices(); renderAdminServices(); }
function renderAdminServices() { document.getElementById("adminServicesList").innerHTML = services.map(s => `<div class="adm-srv-row"><div><strong>${escapeHtml(s.name)}</strong> • ${s.price} CUP</div><div style="display:flex;gap:5px;"><button onclick="adminEditService('${s.id}')">Editar</button><button onclick="adminDeleteService('${s.id}')">Quitar</button></div></div>`).join(""); }

function adminAddProduct() {
  const name = document.getElementById("admProdName").value.trim(), price = parseInt(document.getElementById("admProdPrice").value, 10);
  const desc = document.getElementById("admProdDesc").value.trim() || "Artículo de barbería.", category = document.getElementById("admProdCat").value || "Herramientas", file = document.getElementById("admProdPhoto").files[0];
  if (!name || price <= 0) return showToast("Datos inválidos.");
  const save = (img = "") => { const p = { id: "p_" + Date.now(), name, category, desc, price, img: sanitizeImgUrl(img) }; products.unshift(p); setStore("ab_products", products); cloudSave("products", p.id, p); ["admProdName","admProdPrice","admProdDesc","admProdPhoto"].forEach(id => { document.getElementById(id).value = ""; }); renderShop(); renderAdminShop(); showToast("Producto agregado."); };
  if (!file) return save("");
  const r = new FileReader(); r.onload = ev => save(ev.target.result); r.readAsDataURL(file);
}
function adminDeleteProduct(id) { if (!confirm("¿Quitar?")) return; products = products.filter(p => p.id !== id); setStore("ab_products", products); cloudDelete("products", id); renderShop(); renderAdminShop(); }
function renderAdminShop() { document.getElementById("adminShopList").innerHTML = products.map(p => `<div class="adm-prod-row"><div><strong>${escapeHtml(p.name)}</strong> • ${p.price} CUP</div><button onclick="adminDeleteProduct('${p.id}')">Quitar</button></div>`).join(""); }

function renderAdmin() {
  const paidDate = b => b.paidDate || b.date;
  const cash = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Efectivo").reduce((a, b) => a + b.total, 0);
  const trans = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Transferencia").reduce((a, b) => a + b.total, 0);
  const exp = expenses.filter(e => e.date === todayStr).reduce((a, b) => a + b.amount, 0);
  const completed = bookings.filter(b => b.status === "Completada");
  document.getElementById("statCash").textContent = cash + " CUP";
  document.getElementById("statTrans").textContent = trans + " CUP";
  document.getElementById("statExp").textContent = exp + " CUP";
  document.getElementById("statNet").textContent = (cash + trans - exp) + " CUP";
  document.getElementById("statTicket").textContent = (completed.length ? Math.round(completed.reduce((a, b) => a + b.total, 0) / completed.length) : 0) + " CUP";
  document.getElementById("pausedList").textContent = pausedDates.length ? "Días libres: " + pausedDates.join(", ") : "Ninguno.";
  renderAdminServices(); renderAdminShop();
  document.getElementById("adminBookings").innerHTML = [...bookings].reverse().map(b => `<div class="admin-item"><strong>${escapeHtml(b.name)}</strong> • ${escapeHtml(b.date)} ${escapeHtml(formatSlot12h(b.time))} • ${b.total} CUP (${escapeHtml(b.status)})<div style="display:flex;gap:6px;margin-top:6px;"><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Confirmada')">Conf.</button><button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Completada')">Cobrar ✓</button><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteBooking(${b.id})">Borrar</button></div></div>`).join("") || "<p style='color:var(--muted);'>Sin citas.</p>";
  document.getElementById("adminOrders").innerHTML = [...orders].reverse().map(o => `<div class="admin-item"><strong>${escapeHtml(o.buyerName)}</strong> • ${escapeHtml(o.items)} • ${o.total} CUP (${escapeHtml(o.status)})<div style="display:flex;gap:6px;margin-top:6px;"><button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setOrderStatus(${o.id},'Entregado')">Entregado</button><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteOrder(${o.id})">Borrar</button></div></div>`).join("") || "<p style='color:var(--muted);'>Sin pedidos.</p>";
}
function setStatus(id, status) { const b = bookings.find(x => x.id === id); if (!b) return; b.status = status; if (status === "Completada") b.paidDate = getLocalTodayISO(); setStore("ab_bookings", bookings); cloudSave("bookings", b.id, b); renderAdmin(); renderTimes(); updateNotifCounters(); }
function deleteBooking(id) { if (!confirm("¿Eliminar?")) return; bookings = bookings.filter(x => x.id !== id); setStore("ab_bookings", bookings); cloudDelete("bookings", id); renderAdmin(); renderTimes(); updateNotifCounters(); }
function setOrderStatus(id, status) { const o = orders.find(x => x.id === id); if (!o) return; o.status = status; setStore("ab_orders", orders); cloudSave("orders", o.id, o); renderAdmin(); }
function deleteOrder(id) { if (!confirm("¿Eliminar?")) return; orders = orders.filter(x => x.id !== id); setStore("ab_orders", orders); cloudDelete("orders", id); renderAdmin(); }
function addExpense() { const desc = document.getElementById("expDesc").value.trim(), amount = parseFloat(document.getElementById("expAmt").value); if (!desc || amount <= 0) return; expenses.push({ date: getLocalTodayISO(), desc, amount }); setStore("ab_expenses", expenses); renderAdmin(); }
function togglePauseDate() { const d = document.getElementById("pauseDateInput").value; if (!d) return; pausedDates = pausedDates.includes(d) ? pausedDates.filter(x => x !== d) : [...pausedDates, d]; setStore("ab_paused", pausedDates); renderAdmin(); renderTimes(); }
function generateQR() { const targetUrl = getEffectivePublicUrl(); document.getElementById("qrImg").src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(targetUrl)}`; document.getElementById("qrBox").style.display = "block"; }
function exportBackup() { const blob = new Blob([JSON.stringify({ settings, services, bookings, orders, expenses, pausedDates, gallery, products, reviews, barbers, publicPageCfg }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `respaldo-barber-${getLocalTodayISO()}.json`; a.click(); }
function importBackup(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = async ev => {
    try {
      const d = JSON.parse(ev.target.result);
      if (d.settings) { settings = { ...DEFAULT_SETTINGS, ...d.settings }; setStore("ab_settings", settings); await cloudSave("settings", "1", settings); }
      if (d.publicPageCfg) { publicPageCfg = { ...publicPageCfg, ...d.publicPageCfg }; setStore("ab_public_page", publicPageCfg); }
      if (Array.isArray(d.services)) { services = d.services; setStore("ab_services", services); for (const s of services) await cloudSave("services", s.id, s); }
      if (Array.isArray(d.products)) { products = d.products; setStore("ab_products", products); for (const p of products) await cloudSave("products", p.id, p); }
      if (Array.isArray(d.bookings)) { bookings = d.bookings; setStore("ab_bookings", bookings); for (const b of bookings) await cloudSave("bookings", b.id, b); }
      if (Array.isArray(d.orders)) { orders = d.orders; setStore("ab_orders", orders); for (const o of orders) await cloudSave("orders", o.id, o); }
      if (Array.isArray(d.expenses)) { expenses = d.expenses; setStore("ab_expenses", expenses); }
      if (Array.isArray(d.pausedDates)) { pausedDates = d.pausedDates; setStore("ab_paused", pausedDates); }
      if (Array.isArray(d.gallery)) { gallery = d.gallery.map(sanitizeImgUrl).filter(Boolean); setStore("ab_gallery", gallery); }
      if (Array.isArray(d.reviews)) { reviews = d.reviews; setStore("ab_reviews", reviews); for (const rv of reviews) await cloudSave("reviews", rv.id || Date.now(), rv); }
      if (Array.isArray(d.barbers)) { barbers = d.barbers; setStore("ab_barbers", barbers); for (const br of barbers) await cloudSave("barbers", br.id, br); }
      applySettingsToUI(); renderPublicPageCard(); renderServices(); renderShop(); renderGallery(); renderReviews(); renderAdmin(); updateNotifCounters();
      showToast("Restaurado y sincronizado.");
    } catch { showToast("Archivo inválido."); }
    e.target.value = "";
  };
  r.readAsText(f);
}

const initialHash = window.location.hash.replace("#", "");
openPage(VALID_PAGES.includes(initialHash) ? initialHash : "inicio", false);

applySettingsToUI();
renderPublicPageCard();
renderLoyaltyStamps(0);
renderServices();
renderShop();
renderGallery();
renderReviews();
updateNotifCounters();
syncFromSupabase();
