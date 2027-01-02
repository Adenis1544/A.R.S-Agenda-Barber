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
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ===== SESIÓN Y ROLES ===== */
let barbers = getStore("ab_barbers", [{ id: "owner", name: "ADENIS R.S BARBER (Dueño)", phone: OWNER_PHONE, pin: ADMIN_ONLY_PIN, planName: "Dueño / Ilimitado", expiresAt: "2099-12-31", isOwner: true }]);
let currentBarberSession = null;

function getSession() { return getStore(AUTH_SESSION_KEY, null); }
function isAuthenticated() { return Boolean(getSession()); }
function isAdminAccount() { const s = getSession(); return Boolean(s && s.role === "admin" && normalizePhone(s.contact) === OWNER_PHONE); }
function isOwnerAdminLogin(contact, pass) { return normalizePhone(contact) === OWNER_PHONE && String(pass).trim() === ADMIN_ONLY_PIN; }

function getBarberPhoto() { return sanitizeImgUrl(getStore(BARBER_PHOTO_KEY, DEFAULT_BARBER_PHOTO)) || DEFAULT_BARBER_PHOTO; }
function applyBarberPhotoToUI() {
  const admin = isAdminAccount();
  document.querySelectorAll(".topbar-logo").forEach((img) => { if (!img.closest("#cfgBarberPhotoPreviewWrap")) img.src = APP_ICON; });
  const wrap = document.getElementById("cfgBarberPhotoPreviewWrap");
  const preview = document.getElementById("cfgBarberPhotoPreview");
  if (wrap) wrap.style.display = admin ? "flex" : "none";
  if (preview) preview.src = admin ? getBarberPhoto() : DEFAULT_BARBER_PHOTO;
}
function clearBarberPhoto() { if (!isAdminAccount()) return showToast("Acceso restringido."); localStorage.removeItem(BARBER_PHOTO_KEY); applyBarberPhotoToUI(); showToast("Foto restablecida."); }

function syncAuthLockUI() {
  const authed = isAuthenticated(), admin = isAdminAccount();
  document.body.classList.toggle("auth-locked", !authed);
  document.getElementById("authCard").style.display = authed ? "none" : "block";
  document.getElementById("authedHomeContent").style.display = authed ? "block" : "none";
  document.getElementById("heroAuthedCta").style.display = authed ? "flex" : "none";
  ["menuAdminBtn", "homeAdminBtn", "settingsAdminBtn", "menuSuperAdminBtn", "settingsSuperAdminBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.style.display = admin ? "inline-flex" : "none";
  });
  if (!admin) { closeAdmin(); closeSuperAdmin(); }
  applyBarberPhotoToUI();
  if (!authed) { pageHistory = ["inicio"]; if (activePage !== "inicio") openPage("inicio", false); }
}

function setAuthMode(mode = "login") {
  const isLogin = mode === "login";
  document.getElementById("tabAuthLogin")?.classList.toggle("active", isLogin);
  document.getElementById("tabAuthRegister")?.classList.toggle("active", !isLogin);
  document.getElementById("authLoginForm").style.display = isLogin ? "block" : "none";
  document.getElementById("authRegisterForm").style.display = isLogin ? "none" : "block";
}
function handleAuthRegister(event) {
  event.preventDefault();
  const name = document.getElementById("regFullName").value.trim(), contact = normalizeContact(document.getElementById("regContact").value), pass = document.getElementById("regPass").value;
  if (!name || !contact || pass.length < 4) return showToast("Completa todos los datos.");
  const users = getStore(AUTH_USERS_KEY, []);
  if (users.some((u) => u.contact === contact)) return showToast("Ese correo o teléfono ya existe.");
  const user = { id: "usr_" + Date.now(), name, contact, pass, role: "user" };
  users.push(user); setStore(AUTH_USERS_KEY, users);
  setStore(AUTH_SESSION_KEY, { id: user.id, name: user.name, contact: user.contact, role: "user" });
  event.target.reset(); pageHistory = ["inicio"]; syncAuthLockUI(); openPage("inicio", false);
}
function handleAuthLogin(event) {
  event.preventDefault();
  const contact = normalizeContact(document.getElementById("loginContact").value), pass = document.getElementById("loginPass").value;
  const users = getStore(AUTH_USERS_KEY, []);
  const user = users.find((u) => u.contact === contact && u.pass === pass);
  if (isOwnerAdminLogin(contact, pass)) {
    setStore(AUTH_SESSION_KEY, { id: user?.id || "admin_owner", name: user?.name || "Administrador", contact: OWNER_PHONE, role: "admin" });
    event.target.reset(); pageHistory = ["inicio"]; syncAuthLockUI(); openPage("inicio", false); return;
  }
  if (!user) return showToast("Datos incorrectos.");
  setStore(AUTH_SESSION_KEY, { id: user.id, name: user.name, contact: user.contact, role: "user" });
  event.target.reset(); pageHistory = ["inicio"]; syncAuthLockUI(); openPage("inicio", false);
}
function handleAuthLogout() {
  localStorage.removeItem(AUTH_SESSION_KEY); toggleSideMenu(false); pageHistory = ["inicio"];
  history.replaceState(null, "", "#inicio"); syncAuthLockUI(); setAuthMode("login"); showToast("Sesión cerrada.");
}

/* ===== NAVEGACIÓN ===== */
function openPage(page, pushHistory = true) {
  const target = !isAuthenticated() ? "inicio" : (VALID_PAGES.includes(page) ? page : "inicio");
  if (pushHistory && target !== activePage) pageHistory.push(target);
  activePage = target;
  document.body.classList.toggle("page-inicio-active", target === "inicio");
  document.querySelectorAll(".page-view").forEach((el) => el.classList.toggle("active", el.id === `page-${target}`));
  document.querySelectorAll(".bottom-nav .bnav-btn").forEach((btn) => { const tab = btn.dataset.tab; btn.classList.toggle("active", tab === target || (target === "avisos" && tab === "inicio")); });
  const backBtn = document.getElementById("backPageBtn");
  if (backBtn) backBtn.style.display = (target === "inicio" || !isAuthenticated()) ? "none" : "inline-flex";
  if (window.location.hash !== `#${target}`) history.replaceState(null, "", `#${target}`);
  window.scrollTo({ top: 0, behavior: "instant" });
}
function goBackPage() { if (pageHistory.length > 1) { pageHistory.pop(); openPage(pageHistory[pageHistory.length - 1] || "inicio", false); } else openPage("inicio", false); }
function toggleSideMenu(open) { document.getElementById("sideMenu").classList.toggle("open", open); document.getElementById("menuOverlay").classList.toggle("show", open); }

/* ===== WEB PUSH ===== */
function getPushApiBase() { const v = String(PUSH_API_BASE || "").trim().replace(/\/$/, ""); return (!v || v === "https://tu-backend.com") ? "" : v; }
function getVapidPublicKey() { const v = String(VAPID_PUBLIC_KEY || "").trim(); return (!v || v === "TU_CLAVE_PUBLICA") ? "" : v; }
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const rawData = atob((base64String + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}
async function refreshPushDeviceStatus() {
  const el = document.getElementById("pushDeviceStatus"); if (!el) return;
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) { el.textContent = "No soportado"; return; }
  if (Notification.permission === "denied") { el.textContent = "Bloqueado en navegador"; return; }
  const apiBase = getPushApiBase(), vapidKey = getVapidPublicKey();
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (Notification.permission === "granted" && sub && apiBase) el.textContent = "Suscrito al servidor";
    else if (Notification.permission === "granted" && (!apiBase || !vapidKey)) el.textContent = "Permiso activo (falta configurar)";
    else if (Notification.permission === "granted") el.textContent = "Permiso concedido";
    else el.textContent = "Sin activar";
  } catch (_) { el.textContent = "Sin activar"; }
}
async function enablePushNotifications() {
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return showToast("Navegador sin soporte Web Push.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") { refreshPushDeviceStatus(); return showToast("Permiso no concedido."); }
  const vapidKey = getVapidPublicKey(), apiBase = getPushApiBase();
  if (!vapidKey || !apiBase) { refreshPushDeviceStatus(); return showToast("Permiso activo. Configura VAPID_PUBLIC_KEY y PUSH_API_BASE."); }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidKey) });
    const session = getSession();
    const res = await fetch(`${apiBase}/api/subscribe`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: sub, contact: session?.contact || "", role: session?.role || "user", prefs: notifPrefs }) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    await refreshPushDeviceStatus(); showToast("Notificaciones push activadas.");
  } catch (_) { await refreshPushDeviceStatus(); showToast("No se pudo registrar la suscripción."); }
}
async function triggerPushEvent(eventType, detail = {}) {
  const apiBase = getPushApiBase();
  if (!apiBase || !notifPrefs.reminders) return;
  try { await fetch(`${apiBase}/api/notify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventType, actor: getSession()?.contact || "", detail }) }); } catch (_) {}
}

/* ===== ESTADO LOCAL ===== */
let settings = { ...DEFAULT_SETTINGS, ...getStore("ab_settings", DEFAULT_SETTINGS) };
let notifPrefs = { ...DEFAULT_NOTIF_PREFS, ...getStore(NOTIF_PREFS_KEY, DEFAULT_NOTIF_PREFS) };
let services = getStore("ab_services", DEFAULT_SERVICES).map(s => ({ category: "Cortes", img: "", ...s, img: sanitizeImgUrl(s.img) }));
let bookings = getStore("ab_bookings", []);
let orders = getStore("ab_orders", []);
let expenses = getStore("ab_expenses", []);
let pausedDates = getStore("ab_paused", []);
let gallery = getStore("ab_gallery", []).map(sanitizeImgUrl).filter(Boolean);
let products = getStore("ab_products", DEFAULT_PRODUCTS).map(p => ({ category: "Herramientas", img: "", ...p, img: sanitizeImgUrl(p.img) }));
let reviews = getStore("ab_reviews", [{ id: "rev_1", name: "Carlos M.", stars: 5, text: "Excelente atención y el machimbrado queda brutal." }]);
let publicPageCfg = getStore("ab_public_page", { url: "", isPublic: false });

let selectedServices = [], selectedLocation = "local", selectedTime = "", selectedPayment = "Efectivo";
let activeServiceFilter = "Todos", activeShopFilter = "Todos", cart = [], lastLoyaltyChecked = null;

const todayStr = getLocalTodayISO();
const dateInput = document.getElementById("bookingDate");
dateInput.min = todayStr; dateInput.value = todayStr;
document.getElementById("pauseDateInput").value = todayStr;

function syncNotifTogglesUI() {
  document.getElementById("notifBookingsToggle").checked = !!notifPrefs.bookings;
  document.getElementById("notifOrdersToggle").checked = !!notifPrefs.orders;
  document.getElementById("notifRemindersToggle").checked = !!notifPrefs.reminders;
}
function saveNotifPrefs() {
  notifPrefs = { bookings: !!document.getElementById("notifBookingsToggle")?.checked, orders: !!document.getElementById("notifOrdersToggle")?.checked, reminders: !!document.getElementById("notifRemindersToggle")?.checked };
  setStore(NOTIF_PREFS_KEY, notifPrefs); updateNotifCounters(); showToast("Preferencias guardadas.");
}
function updateNotifCounters() {
  const pb = bookings.filter(b => b.status === "Pendiente").length, po = orders.filter(o => o.status === "Pendiente").length;
  const total = (notifPrefs.bookings ? pb : 0) + (notifPrefs.orders ? po : 0);
  const badge = document.getElementById("topbarNotifCount");
  if (badge) { badge.textContent = String(total); badge.style.display = total > 0 ? "inline-flex" : "none"; }
  document.getElementById("unreadBookingsCount").textContent = notifPrefs.bookings ? `${pb} pendiente(s)` : "Desactivado";
  document.getElementById("unreadOrdersCount").textContent = notifPrefs.orders ? `${po} pendiente(s)` : "Desactivado";
}
function applySettingsToUI() {
  const shopName = settings.shopName || DEFAULT_SETTINGS.shopName;
  document.title = `${shopName} | Agenda tu Cita`;
  document.getElementById("topbarBrand").textContent = shopName;
  document.getElementById("footerBrand").textContent = shopName;
  const hero = document.getElementById("heroImg");
  if (hero) { hero.src = sanitizeImgUrl(settings.heroImg) || DEFAULT_HERO; hero.onerror = () => { hero.src = DEFAULT_HERO; }; }
  document.getElementById("homeFeeLabel").textContent = settings.homeFee;
  document.getElementById("homeMuniLabel").textContent = settings.municipality;
  document.getElementById("municipalityLabel").textContent = settings.municipality;
  document.getElementById("shopMuniConfirm").textContent = settings.municipality;
  document.getElementById("deliveryFeeLabel").textContent = settings.deliveryFee + " CUP";
  document.getElementById("footerPhone").textContent = "+" + settings.phone;
  document.getElementById("lateWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent("Hola, te aviso sobre mi cita de hoy.")}`;
  document.getElementById("mapsLink").href = `https://maps.google.com/?q=${encodeURIComponent(settings.municipality + " Cuba")}`;
  document.getElementById("scheduleDisplay").innerHTML = `<strong>${escapeHtml(settings.weekText)}</strong><br/><strong>${escapeHtml(settings.sunText)}</strong>`;
  document.getElementById("lunchNoteDisplay").textContent = settings.lunchNote;
  syncNotifTogglesUI(); updateNotifCounters(); refreshPushDeviceStatus();
}

async function syncFromSupabase() {
  if (!cloud) return;
  const [stg, srv, prd, bk, ord, rev, brb] = await Promise.all([
    cloud.from("settings").select("data").eq("id", 1).maybeSingle(),
    cloud.from("services").select("data"), cloud.from("products").select("data"),
    cloud.from("bookings").select("data"), cloud.from("orders").select("data"),
    cloud.from("reviews").select("data"), cloud.from("barbers").select("data")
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

/* ===== MULTI-BARBERO / SUPER ADMIN ===== */
function openRegisterBarberModal() { document.getElementById("registerBarberModal").style.display = "flex"; }
function closeRegisterBarber() { document.getElementById("registerBarberModal").style.display = "none"; }
function registerNewBarber() {
  const name = document.getElementById("regShopName").value.trim(), phone = normalizePhone(document.getElementById("regPhone").value), pin = document.getElementById("regPin").value.trim();
  if (!name || phone.length < 10 || pin.length < 4) return showToast("Completa todos los campos.");
  if (barbers.some(b => b.pin === pin)) return showToast("Ese PIN ya está en uso.");
  const b = { id: "b_" + Date.now(), name, phone, pin, planName: "Mes de Prueba Gratis", expiresAt: addDaysISO(30), isOwner: false };
  barbers.push(b); setStore("ab_barbers", barbers); cloudSave("barbers", b.id, b);
  closeRegisterBarber(); showToast(`¡Cuenta creada! 30 días gratis. PIN: ${pin}`);
}
function openSuperAdminModal() {
  if (!isAdminAccount()) return showToast("Acceso restringido.");
  const pin = prompt("PIN de Super Administrador:");
  if (pin === SUPER_ADMIN_PIN) { document.getElementById("superAdminModal").style.display = "flex"; renderSuperAdmin(); }
  else if (pin !== null) showToast("Acceso denegado.");
}
function closeSuperAdmin() { document.getElementById("superAdminModal").style.display = "none"; }
function renderSuperAdmin() {
  document.getElementById("superAdminMultiBarbersList").innerHTML = barbers.map(b => {
    const days = b.isOwner ? "∞" : daysRemaining(b.expiresAt);
    return `<div class="admin-item"><strong>${escapeHtml(b.name)}</strong> (${b.isOwner ? "DUEÑO" : days + " días"})<br/><span style="font-size:0.78rem;color:var(--muted);">WA: ${escapeHtml(b.phone)} | PIN: ${escapeHtml(b.pin)} | Vence: ${escapeHtml(b.expiresAt)}</span>${b.isOwner ? "" : `<div style="display:flex;gap:5px;margin-top:6px;"><button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;" onclick="extendBarberPlan('${b.id}',30,'1 Mes')">+30d</button><button class="btn btn-secondary" type="button" style="width:auto;padding:4px 8px;font-size:0.72rem;color:#f87171;" onclick="deleteBarber('${b.id}')">Borrar</button></div>`}</div>`;
  }).join("");
}
function extendBarberPlan(id, days, label) { const b = barbers.find(x => x.id === id); if (!b) return; const base = daysRemaining(b.expiresAt) > 0 ? new Date(b.expiresAt + "T00:00:00") : new Date(); base.setDate(base.getDate() + days); b.expiresAt = formatDateLocalISO(base); b.planName = label; setStore("ab_barbers", barbers); cloudSave("barbers", b.id, b); renderSuperAdmin(); }
function deleteBarber(id) { barbers = barbers.filter(x => x.id !== id); setStore("ab_barbers", barbers); cloudDelete("barbers", id); renderSuperAdmin(); }

/* ===== PÁGINA PÚBLICA ===== */
function getAutoSiteUrl() { return (window.location.protocol === "http:" || window.location.protocol === "https:") ? `${window.location.origin}${window.location.pathname.replace(/index\.html$/i, "")}` : ""; }
function getEffectivePublicUrl() { return (publicPageCfg.url || "").trim() || getAutoSiteUrl() || window.location.href; }
function renderPublicPageCard() {
  const urlEl = document.getElementById("ppUrlText"); if (!urlEl) return;
  urlEl.textContent = getEffectivePublicUrl();
  document.getElementById("ppStatusBadge").classList.toggle("online", !!publicPageCfg.isPublic);
  document.getElementById("ppStatusText").textContent = publicPageCfg.isPublic ? "Disponible al público" : "No disponible al público";
  document.getElementById("ppCustomUrl").value = publicPageCfg.url || "";
  document.getElementById("ppIsPublicToggle").checked = !!publicPageCfg.isPublic;
}
function copyPublicUrl() { navigator.clipboard?.writeText(getEffectivePublicUrl()).catch(() => {}); showToast("Enlace copiado."); }
function openPublicQR() { const c = document.getElementById("ppQrContainer"), img = document.getElementById("ppQrImg"); if (c.style.display === "block") { c.style.display = "none"; return; } img.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(getEffectivePublicUrl())}`; c.style.display = "block"; }
function togglePublicConfig() { const b = document.getElementById("ppConfigBox"); b.style.display = b.style.display === "none" ? "block" : "none"; }
function savePublicPageConfig() {
  const u = (document.getElementById("ppCustomUrl")?.value || "").trim();
  if (u && !u.startsWith("https://") && !u.startsWith("http://")) return showToast("Usa https:// o http://");
  publicPageCfg.url = u; publicPageCfg.isPublic = !!document.getElementById("ppIsPublicToggle")?.checked;
  setStore("ab_public_page", publicPageCfg); renderPublicPageCard(); togglePublicConfig(); showToast("Guardado.");
}
async function sharePage() { const url = getEffectivePublicUrl(); toggleSideMenu(false); if (navigator.share) { try { await navigator.share({ title: settings.shopName, url }); return; } catch (_) {} } navigator.clipboard?.writeText(url).catch(() => {}); showToast("Enlace copiado."); }

/* ===== FIDELIDAD, AGENDA, TIENDA, GALERÍA, RESEÑAS, BOT ===== */
function getClientCutCount(p) { const n = normalizePhone(p); return n ? bookings.filter(b => normalizePhone(b.phone) === n && b.status === "Completada").length : 0; }
function getLoyaltyInfo(p) {
  const count = getClientCutCount(p), stampsInCycle = count === 0 ? 0 : (count % 10 === 0 ? 10 : count % 10), nextMod = (count + 1) % 10;
  let discountRate = 0, upcomingNotice = "";
  if (nextMod === 0) { discountRate = 1; upcomingNotice = "👑 ¡Tu próximo corte (10.º) es GRATIS!"; }
  else if (nextMod === 5) { discountRate = 0.5; upcomingNotice = "🎉 ¡Tu próximo corte (5.º) tiene 50% OFF!"; }
  return { count, stampsInCycle, discountRate, upcomingNotice };
}
function renderLoyaltyStamps(stampsInCycle = 0) {
  let html = "";
  for (let i = 1; i <= 10; i++) html += `<div class="stamp ${i <= stampsInCycle ? "filled" : ""} ${i === 5 ? "prize5" : ""} ${i === 10 ? "prize10" : ""}"><i class="fas ${i === 10 ? "fa-gift" : i === 5 ? "fa-percent" : "fa-cut"}"></i><span>${i === 5 ? "50%" : i === 10 ? "FREE" : i}</span></div>`;
  document.getElementById("loyaltyStamps").innerHTML = html;
}
function checkLoyaltyPublic() { const norm = normalizePhone(document.getElementById("loyaltyPhoneInput").value); if (!norm) return showToast("Escribe tu WhatsApp."); const info = getLoyaltyInfo(norm); lastLoyaltyChecked = { phone: norm, ...info }; renderLoyaltyStamps(info.stampsInCycle); document.getElementById("shareLoyaltyBtn").style.display = "inline-flex"; document.getElementById("loyaltyStatusMsg").textContent = info.upcomingNotice || `Llevas ${info.count} corte(s) (${info.stampsInCycle}/10).`; }
function shareLoyaltyCard() { if (!lastLoyaltyChecked) return; window.open(`https://wa.me/?text=${encodeURIComponent(`👑 Mi tarjeta en ${settings.shopName}: ${lastLoyaltyChecked.stampsInCycle}/10 sellos. ${getEffectivePublicUrl()}`)}`, "_blank", "noopener"); }

function setServiceFilter(cat, btn) { activeServiceFilter = cat; document.querySelectorAll("#serviceFilterTabs .filter-tab").forEach(b => b.classList.remove("active")); btn.classList.add("active"); renderServices(); }
function renderServices() {
  const box = document.getElementById("servicesList"), filtered = activeServiceFilter === "Todos" ? services : services.filter(s => (s.category || "Cortes") === activeServiceFilter);
  box.innerHTML = filtered.length ? filtered.map(s => { const checked = selectedServices.includes(s.id); return `<div class="service-item ${checked ? "selected" : ""}" onclick="toggleService('${s.id}')"><div class="service-left"><input type="checkbox" ${checked ? "checked" : ""} />${s.img ? `<img class="service-thumb" src="${s.img}" alt="${escapeHtml(s.name)}" loading="lazy" />` : `<div class="service-thumb service-thumb-placeholder"><i class="fas fa-cut"></i></div>`}<div><div class="service-name">${escapeHtml(s.name)}</div><div class="service-meta">${escapeHtml(s.category || "Cortes")} • ${s.mins} min</div></div></div><div class="service-price">${s.price} CUP</div></div>`; }).join("") : `<div style="color:var(--muted);">Sin servicios.</div>`;
  updateTotals();
}
function toggleService(id) { selectedServices = selectedServices.includes(id) ? selectedServices.filter(x => x !== id) : [...selectedServices, id]; renderServices(); }
function selectLocation(loc) { selectedLocation = loc; document.getElementById("locLocalBtn").classList.toggle("active", loc === "local"); document.getElementById("locHomeBtn").classList.toggle("active", loc === "domicilio"); document.getElementById("homeAddressWrap").style.display = loc === "domicilio" ? "block" : "none"; updateTotals(); }
function getSelectedServicesSummary() { const chosen = services.filter(s => selectedServices.includes(s.id)); const serviceTotal = chosen.reduce((a, b) => a + b.price, 0); const homeFee = selectedLocation === "domicilio" ? Number(settings.homeFee) : 0; return { chosen, names: chosen.map(s => s.name), serviceTotal, homeFee, total: serviceTotal + homeFee, mins: chosen.reduce((a, b) => a + b.mins, 0) }; }
function updateTotals() { const { total, mins } = getSelectedServicesSummary(); document.getElementById("totalPrice").textContent = total + " CUP"; document.getElementById("totalTime").textContent = mins + " min"; previewLoyaltyDiscount(); }
function previewLoyaltyDiscount() { const phone = normalizePhone(document.getElementById("clientPhone")?.value || ""); const el = document.getElementById("bookingLoyaltyPreview"); if (!el || !phone || phone.length < 10) { if (el) el.style.display = "none"; return; } const info = getLoyaltyInfo(phone); const { serviceTotal, homeFee } = getSelectedServicesSummary(); if (!info.discountRate || serviceTotal <= 0) { el.style.display = "none"; return; } el.innerHTML = `${escapeHtml(info.upcomingNotice)}<br/>Total: <strong>${serviceTotal - Math.round(serviceTotal * info.discountRate) + homeFee} CUP</strong>`; el.style.display = "block"; }
function goToStep(step) { if (step === 2 && !selectedServices.length) return showToast("Selecciona un servicio."); if (step === 3 && !selectedTime) return showToast("Selecciona un horario."); document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active")); document.querySelectorAll(".step-pill").forEach((p, i) => p.classList.toggle("active", i < step)); document.getElementById("step" + step).classList.add("active"); if (step === 2) renderTimes(); }
function buildTimeSlotsForDate(dateStr) { const isSunday = new Date(dateStr + "T12:00:00").getDay() === 0, slots = [], fmt = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; if (isSunday) { for (let m = 540; m < 840; m += 30) slots.push(fmt(m)); } else { for (let m = 480; m < 720; m += 30) slots.push(fmt(m)); for (let m = 780; m < 1080; m += 30) slots.push(fmt(m)); } return slots; }
function isSlotOverlapping(date, slotTime, durationMins, ignoreId = null) { const start = slotToMinutes(slotTime), end = start + Math.max(15, durationMins); return bookings.filter(b => b.date === date && b.status !== "Cancelada" && b.id !== ignoreId).some(b => { const bs = slotToMinutes(b.time), be = bs + (Number(b.mins) || 45); return start < be && end > bs; }); }
function renderTimes() { const date = dateInput.value, isPaused = pausedDates.includes(date); document.getElementById("dayClosedNotice").style.display = isPaused ? "block" : "none"; const grid = document.getElementById("timeGrid"); if (isPaused) { grid.innerHTML = ""; selectedTime = ""; return; } const { mins } = getSelectedServicesSummary(); grid.innerHTML = buildTimeSlotsForDate(date).map(t => `<button type="button" class="time-btn ${selectedTime === t && !isSlotOverlapping(date, t, mins, pendingRescheduleId) ? "selected" : ""}" ${isSlotOverlapping(date, t, mins, pendingRescheduleId) ? "disabled" : ""} onclick="selectedTime='${t}'; renderTimes();">${formatSlot12h(t)}</button>`).join(""); }
function selectPayment(m) { selectedPayment = m; document.getElementById("payCashBtn").classList.toggle("active", m === "Efectivo"); document.getElementById("payTransBtn").classList.toggle("active", m === "Transferencia"); document.getElementById("transferBox").style.display = m === "Transferencia" ? "block" : "none"; }
function copyCard() { navigator.clipboard?.writeText(CARD_NUMBER).catch(() => {}); showToast("Tarjeta copiada."); }
function repeatLastBooking() { const phone = normalizePhone(document.getElementById("clientPhone").value); const prev = [...bookings].reverse().find(b => normalizePhone(b.phone) === phone); if (!prev) return showToast("Sin citas previas."); document.getElementById("clientName").value = prev.name; selectedServices = (prev.serviceIds || []).filter(id => services.some(s => s.id === id)); selectLocation(prev.location || "local"); if (prev.location === "domicilio" && prev.homeAddress) document.getElementById("homeAddress").value = prev.homeAddress; renderServices(); }
function submitBooking() {
  const name = document.getElementById("clientName").value.trim(), phone = normalizePhone(document.getElementById("clientPhone").value), date = dateInput.value, isHome = selectedLocation === "domicilio", homeAddress = (document.getElementById("homeAddress")?.value || "").trim();
  const { names, serviceTotal, homeFee, mins } = getSelectedServicesSummary();
  if (!selectedTime || pausedDates.includes(date) || isSlotOverlapping(date, selectedTime, mins, pendingRescheduleId)) return showToast("Horario no disponible.");
  if (!name || phone.length < 10 || (isHome && homeAddress.length < 6)) return showToast("Completa tus datos.");
  if (pendingRescheduleId) { const oldB = bookings.find(x => x.id === pendingRescheduleId); if (oldB) { oldB.status = "Cancelada"; cloudSave("bookings", oldB.id, oldB); } pendingRescheduleId = null; }
  const info = getLoyaltyInfo(phone), discountAmount = Math.round(serviceTotal * info.discountRate), total = Math.max(0, serviceTotal - discountAmount) + homeFee, serviceNames = names.join(", ");
  const booking = { id: Date.now(), name, phone, clientType: document.getElementById("clientType").value, date, time: selectedTime, serviceIds: [...selectedServices], services: serviceNames, location: selectedLocation, homeAddress: isHome ? homeAddress : "", subtotal: serviceTotal + homeFee, discountAmount, total, mins, payment: selectedPayment, status: "Pendiente" };
  bookings.push(booking); setStore("ab_bookings", bookings); cloudSave("bookings", booking.id, booking); updateNotifCounters(); triggerPushEvent("new_booking", booking);
  document.getElementById("sendWaLink").href = `https://wa.me/${settings.phone}?text=${encodeURIComponent(`Cita: ${name} | ${date} ${formatSlot12h(selectedTime)} | ${serviceNames} | ${total} CUP (${selectedPayment})`)}`;
  document.querySelectorAll(".step-pane").forEach(p => p.classList.remove("active")); document.getElementById("stepDone").classList.add("active");
}
function resetBooking() { pendingRescheduleId = null; selectedServices = []; selectedTime = ""; renderServices(); goToStep(1); }
function lookupClientBookings() { const phone = normalizePhone(document.getElementById("managePhoneInput").value); const active = bookings.filter(b => normalizePhone(b.phone) === phone && (b.status === "Pendiente" || b.status === "Confirmada")); document.getElementById("manageBookingsResult").innerHTML = active.length ? active.map(b => `<div class="admin-item"><strong>${escapeHtml(b.date)} ${escapeHtml(formatSlot12h(b.time))}</strong> — ${escapeHtml(b.services)}<div class="btn-row"><button type="button" class="btn btn-secondary" style="color:#f87171;" onclick="clientCancelBooking(${b.id})">Cancelar</button><button type="button" class="btn btn-gold" onclick="clientRescheduleBooking(${b.id})">Reagendar</button></div></div>`).join("") : `<div style="color:var(--muted);">Sin citas activas.</div>`; }
function clientCancelBooking(id) { const b = bookings.find(x => x.id === id); if (!b) return; b.status = "Cancelada"; setStore("ab_bookings", bookings); cloudSave("bookings", b.id, b); lookupClientBookings(); updateNotifCounters(); }
function clientRescheduleBooking(id) { const b = bookings.find(x => x.id === id); if (!b) return; pendingRescheduleId = b.id; selectedServices = (b.serviceIds || []).filter(sid => services.some(s => s.id === sid)); document.getElementById("clientName").value = b.name; document.getElementById("clientPhone").value = b.phone; selectLocation(b.location || "local"); dateInput.value = b.date >= todayStr ? b.date : todayStr; selectedTime = ""; renderServices(); openPage("agenda"); goToStep(2); }

function setShopFilter(cat, btn) { activeShopFilter = cat; document.querySelectorAll("#shopFilterTabs .filter-tab").forEach(b => b.classList.remove("active")); btn.classList.add("active"); renderShop(); }
function renderShop() { const filtered = activeShopFilter === "Todos" ? products : products.filter(p => (p.category || "Herramientas") === activeShopFilter); document.getElementById("shopGrid").innerHTML = filtered.length ? filtered.map(p => `<div class="product-card"><div>${p.img ? `<img class="product-img" src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />` : `<div class="product-img" style="display:flex;align-items:center;justify-content:center;color:var(--muted);"><i class="fas fa-cut"></i></div>`}<div class="product-title" style="margin-top:6px;">${escapeHtml(p.name)}</div><div class="product-desc">${escapeHtml(p.desc)}</div></div><div><div class="product-price">${p.price} CUP</div><button class="btn btn-secondary" type="button" style="margin-top:6px;padding:8px;font-size:0.84rem;" onclick="addToCart('${p.id}')"><i class="fas fa-cart-plus"></i> Agregar</button></div></div>`).join("") : `<div style="grid-column:1/-1;color:var(--muted);">Sin productos.</div>`; renderCart(); }
function addToCart(id) { const prod = products.find(p => p.id === id); if (!prod) return; const item = cart.find(c => c.id === id); if (item) item.qty++; else cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 }); renderCart(); showToast("Agregado."); }
function changeQty(id, d) { const item = cart.find(c => c.id === id); if (!item) return; item.qty += d; if (item.qty <= 0) cart = cart.filter(c => c.id !== id); renderCart(); }
function renderCart() { const box = document.getElementById("cartItems"); if (!cart.length) { box.innerHTML = `<div style="color:var(--muted);font-size:0.84rem;">Carrito vacío.</div>`; document.getElementById("cartSubtotal").textContent = "0 CUP"; document.getElementById("cartTotal").textContent = "0 CUP"; return; } const sub = cart.reduce((a, b) => a + b.price * b.qty, 0); box.innerHTML = cart.map(c => `<div class="cart-item"><div><strong>${escapeHtml(c.name)}</strong> (${c.price * c.qty} CUP)</div><div class="qty-controls"><button class="qty-btn" onclick="changeQty('${c.id}',-1)">-</button><span>${c.qty}</span><button class="qty-btn" onclick="changeQty('${c.id}',1)">+</button></div></div>`).join(""); document.getElementById("cartSubtotal").textContent = sub + " CUP"; document.getElementById("cartTotal").textContent = (sub + Number(settings.deliveryFee)) + " CUP"; }
function sendShopOrder() { if (!cart.length) return showToast("Carrito vacío."); const buyerName = document.getElementById("shopName").value.trim(), buyerPhone = normalizePhone(document.getElementById("shopPhone").value), address = document.getElementById("shopAddress").value.trim(); if (!buyerName || buyerPhone.length < 10 || address.length < 6 || !document.getElementById("shopConfirmLocal").checked) return showToast("Completa los datos."); const total = cart.reduce((a, b) => a + b.price * b.qty, 0) + Number(settings.deliveryFee); const order = { id: Date.now(), date: getLocalTodayISO(), buyerName, buyerPhone, address, items: cart.map(c => `${c.name} x${c.qty}`).join(", "), total, status: "Pendiente" }; orders.push(order); setStore("ab_orders", orders); cloudSave("orders", order.id, order); updateNotifCounters(); triggerPushEvent("new_order", order); window.open(`https://wa.me/${settings.phone}?text=${encodeURIComponent(`Pedido: ${buyerName} | ${total} CUP | ${address}`)}`, "_blank", "noopener"); cart = []; renderCart(); }

function renderGallery() { document.getElementById("galleryGrid").innerHTML = gallery.length ? gallery.map((src, i) => `<img src="${src}" alt="Corte ${i + 1}" loading="lazy" onclick="openLightbox(${i})">`).join("") : `<div style="grid-column:1/-1;text-align:center;color:var(--muted);">Sin fotos aún.</div>`; }
function openLightbox(i) { document.getElementById("lightboxImg").src = gallery[i]; document.getElementById("lightboxModal").style.display = "flex"; }
function closeLightbox() { document.getElementById("lightboxModal").style.display = "none"; }
function requestStyleFromLightbox() { closeLightbox(); openPage("agenda"); goToStep(1); }
async function uploadPhoto(e) { if (!isAdminAccount()) return showToast("Acceso restringido."); const file = e.target.files[0]; if (!file) return; try { const img = await compressImageFile(file, 800, 0.72); gallery.unshift(img); gallery = gallery.slice(0, 12); setStore("ab_gallery", gallery); renderGallery(); showToast("Foto subida."); } catch (err) { showToast(err?.message || "Error."); } finally { e.target.value = ""; } }
function renderReviews() { document.getElementById("reviewsList").innerHTML = reviews.map(r => `<div class="review-item"><div style="display:flex;justify-content:space-between;"><strong>${escapeHtml(r.name)}</strong><span class="stars">${"★".repeat(r.stars)}</span></div><div style="font-size:0.85rem;color:var(--muted);">${escapeHtml(r.text)}</div></div>`).join(""); }
function addReview() { const name = document.getElementById("revName").value.trim(), text = document.getElementById("revText").value.trim(), stars = parseInt(document.getElementById("revStars").value, 10); if (!name || !text) return showToast("Completa reseña."); const rev = { id: "rev_" + Date.now(), name, stars, text }; reviews.unshift(rev); setStore("ab_reviews", reviews); cloudSave("reviews", rev.id, rev); document.getElementById("revName").value = ""; document.getElementById("revText").value = ""; renderReviews(); }
function toggleBot() { const w = document.getElementById("botWindow"); w.style.display = w.style.display === "flex" ? "none" : "flex"; }
function sendBotMsg() { const inp = document.getElementById("botInput"), q = inp.value.trim(); if (!q) return; const box = document.getElementById("botMsgs"); const u = document.createElement("div"); u.className = "msg user"; u.textContent = q; box.appendChild(u); inp.value = ""; const b = document.createElement("div"); b.className = "msg bot"; b.textContent = `Horario: ${settings.weekText}. Domicilio: +${settings.homeFee} CUP.`; box.appendChild(b); }

/* ===== PANEL DE ADMINISTRACIÓN ===== */
function openAdminPanel() {
  if (!isAdminAccount()) return showToast("Acceso restringido.");
  currentBarberSession = barbers.find(b => b.isOwner) || null;
  document.getElementById("adminModal").style.display = "flex";
  ["ShopName","Phone","Muni","HomeFee","DeliveryFee","WeekText","SunText","LunchNote"].forEach(k => {
    const map = { ShopName:"shopName", Phone:"phone", Muni:"municipality", HomeFee:"homeFee", DeliveryFee:"deliveryFee", WeekText:"weekText", SunText:"sunText", LunchNote:"lunchNote" };
    document.getElementById("cfg" + k).value = settings[map[k]];
  });
  applyBarberPhotoToUI(); renderAdmin();
}
function closeAdmin() { document.getElementById("adminModal").style.display = "none"; }
function copyOwnerCard() { navigator.clipboard?.writeText(OWNER_CARD).catch(() => {}); showToast("Tarjeta copiada."); }
function selectPlanToPay(planName, price, days) { if (!isAdminAccount()) return; window.open(`https://wa.me/${OWNER_PHONE}?text=${encodeURIComponent(`Renovación: ${planName} (${days}d) - ${price} CUP - Tarjeta ${OWNER_CARD}`)}`, "_blank", "noopener"); }
async function changeHeroPhoto(e) { if (!isAdminAccount()) return; const file = e.target.files[0]; if (!file) return; try { settings.heroImg = await compressImageFile(file, 960, 0.78); setStore("ab_settings", settings); cloudSave("settings", 1, settings); applySettingsToUI(); showToast("Portada actualizada."); } catch (err) { showToast(err?.message || "Error."); } finally { e.target.value = ""; } }
function resetHeroPhoto() { if (!isAdminAccount()) return; settings.heroImg = ""; setStore("ab_settings", settings); cloudSave("settings", 1, settings); applySettingsToUI(); showToast("Portada restaurada."); }
async function saveSiteSettings() {
  if (!isAdminAccount()) return showToast("Acceso restringido.");
  const file = document.getElementById("cfgBarberPhoto")?.files?.[0];
  if (file) { try { setStore(BARBER_PHOTO_KEY, await compressImageFile(file, 400, 0.75)); } catch (err) { return showToast(err?.message || "Error."); } }
  settings.shopName = document.getElementById("cfgShopName").value.trim() || DEFAULT_SETTINGS.shopName;
  settings.phone = document.getElementById("cfgPhone").value.replace(/\D/g, "") || OWNER_PHONE;
  settings.municipality = document.getElementById("cfgMuni").value.trim() || DEFAULT_SETTINGS.municipality;
  settings.homeFee = Math.max(0, parseInt(document.getElementById("cfgHomeFee").value, 10) || 0);
  settings.deliveryFee = Math.max(0, parseInt(document.getElementById("cfgDeliveryFee").value, 10) || 0);
  settings.weekText = document.getElementById("cfgWeekText").value.trim() || DEFAULT_SETTINGS.weekText;
  settings.sunText = document.getElementById("cfgSunText").value.trim() || DEFAULT_SETTINGS.sunText;
  settings.lunchNote = document.getElementById("cfgLunchNote").value.trim() || DEFAULT_SETTINGS.lunchNote;
  setStore("ab_settings", settings); cloudSave("settings", 1, settings); applySettingsToUI(); applyBarberPhotoToUI(); updateTotals(); renderCart(); showToast("Ajustes guardados.");
}
async function adminSaveService() {
  if (!isAdminAccount()) return;
  const editId = document.getElementById("admSrvId").value.trim(), name = document.getElementById("admSrvName").value.trim(), price = parseInt(document.getElementById("admSrvPrice").value, 10), mins = parseInt(document.getElementById("admSrvMins").value, 10) || 30, category = document.getElementById("admSrvCat").value || "Cortes", file = document.getElementById("admSrvPhoto").files[0];
  if (!name || price <= 0) return showToast("Datos inválidos.");
  let imgData; if (file) { try { imgData = await compressImageFile(file, 640, 0.75); } catch (err) { return showToast(err?.message || "Error."); } }
  let target;
  if (editId) { target = services.find(x => x.id === editId); if (!target) return; target.name = name; target.price = price; target.mins = mins; target.category = category; if (imgData !== undefined) target.img = imgData; }
  else { target = { id: "srv_" + Date.now(), name, category, price, mins, img: imgData || "" }; services.unshift(target); }
  setStore("ab_services", services); cloudSave("services", target.id, target); adminCancelEditService(); renderServices(); renderAdminServices(); showToast("Servicio guardado.");
}
function adminEditService(id) { const s = services.find(x => x.id === id); if (!s) return; document.getElementById("admSrvId").value = s.id; document.getElementById("admSrvName").value = s.name; document.getElementById("admSrvPrice").value = s.price; document.getElementById("admSrvMins").value = s.mins; document.getElementById("admSrvCat").value = s.category || "Cortes"; document.getElementById("admSrvSubmitBtn").textContent = "Guardar cambios"; document.getElementById("admSrvCancelBtn").style.display = "inline-flex"; }
function adminCancelEditService() { ["admSrvId","admSrvName","admSrvPrice","admSrvMins","admSrvPhoto"].forEach(id => { document.getElementById(id).value = ""; }); document.getElementById("admSrvSubmitBtn").textContent = "Agregar servicio"; document.getElementById("admSrvCancelBtn").style.display = "none"; }
function adminDeleteService(id) { if (!isAdminAccount()) return; services = services.filter(s => s.id !== id); setStore("ab_services", services); cloudDelete("services", id); renderServices(); renderAdminServices(); }
function renderAdminServices() { document.getElementById("adminServicesList").innerHTML = services.map(s => `<div class="adm-srv-row"><div><strong>${escapeHtml(s.name)}</strong> • ${s.price} CUP</div><div style="display:flex;gap:5px;"><button onclick="adminEditService('${s.id}')">Editar</button><button onclick="adminDeleteService('${s.id}')">Quitar</button></div></div>`).join(""); }
async function adminAddProduct() {
  if (!isAdminAccount()) return;
  const name = document.getElementById("admProdName").value.trim(), price = parseInt(document.getElementById("admProdPrice").value, 10), desc = document.getElementById("admProdDesc").value.trim() || "Artículo de barbería.", category = document.getElementById("admProdCat").value || "Herramientas", file = document.getElementById("admProdPhoto").files[0];
  if (!name || price <= 0) return showToast("Datos inválidos.");
  let img = ""; if (file) { try { img = await compressImageFile(file, 640, 0.75); } catch (err) { return showToast(err?.message || "Error."); } }
  const p = { id: "p_" + Date.now(), name, category, desc, price, img }; products.unshift(p); setStore("ab_products", products); cloudSave("products", p.id, p); ["admProdName","admProdPrice","admProdDesc","admProdPhoto"].forEach(id => { document.getElementById(id).value = ""; }); renderShop(); renderAdminShop(); showToast("Producto agregado.");
}
function adminDeleteProduct(id) { if (!isAdminAccount()) return; products = products.filter(p => p.id !== id); setStore("ab_products", products); cloudDelete("products", id); renderShop(); renderAdminShop(); }
function renderAdminShop() { document.getElementById("adminShopList").innerHTML = products.map(p => `<div class="adm-prod-row"><div><strong>${escapeHtml(p.name)}</strong> • ${p.price} CUP</div><button onclick="adminDeleteProduct('${p.id}')">Quitar</button></div>`).join(""); }

function renderAdmin() {
  if (!isAdminAccount()) return;
  const users = getStore(AUTH_USERS_KEY, []);
  document.getElementById("superAdminBarbersList").innerHTML = users.length ? users.map(u => `<div class="admin-item"><strong>${escapeHtml(u.name)}</strong> • ${escapeHtml(u.contact)} (${escapeHtml(u.role || "user")})</div>`).join("") : `<div style="color:var(--muted);font-size:0.8rem;">Cuentas registradas: 0</div>`;
  const paidDate = b => b.paidDate || b.date;
  const cash = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Efectivo").reduce((a, b) => a + b.total, 0);
  const trans = bookings.filter(b => paidDate(b) === todayStr && b.status === "Completada" && b.payment === "Transferencia").reduce((a, b) => a + b.total, 0);
  const exp = expenses.filter(e => e.date === todayStr).reduce((a, b) => a + b.amount, 0);
  const completed = bookings.filter(b => b.status === "Completada");
  document.getElementById("statCash").textContent = cash + " CUP"; document.getElementById("statTrans").textContent = trans + " CUP"; document.getElementById("statExp").textContent = exp + " CUP"; document.getElementById("statNet").textContent = (cash + trans - exp) + " CUP"; document.getElementById("statTicket").textContent = (completed.length ? Math.round(completed.reduce((a, b) => a + b.total, 0) / completed.length) : 0) + " CUP";
  document.getElementById("pausedList").textContent = pausedDates.length ? "Días libres: " + pausedDates.join(", ") : "Ninguno.";
  renderAdminServices(); renderAdminShop();
  document.getElementById("adminBookings").innerHTML = [...bookings].reverse().map(b => `<div class="admin-item"><strong>${escapeHtml(b.name)}</strong> • ${escapeHtml(b.date)} ${escapeHtml(formatSlot12h(b.time))} • ${b.total} CUP (${escapeHtml(b.status)})<div style="display:flex;gap:6px;margin-top:6px;"><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Confirmada')">Conf.</button><button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setStatus(${b.id},'Completada')">Cobrar ✓</button><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteBooking(${b.id})">Borrar</button></div></div>`).join("") || "<p style='color:var(--muted);'>Sin citas.</p>";
  document.getElementById("adminOrders").innerHTML = [...orders].reverse().map(o => `<div class="admin-item"><strong>${escapeHtml(o.buyerName)}</strong> • ${escapeHtml(o.items)} • ${o.total} CUP (${escapeHtml(o.status)})<div style="display:flex;gap:6px;margin-top:6px;"><button class="btn btn-primary" style="width:auto;padding:5px 8px;font-size:0.75rem;" onclick="setOrderStatus(${o.id},'Entregado')">Entregado</button><button class="btn btn-secondary" style="width:auto;padding:5px 8px;font-size:0.75rem;color:#f87171;" onclick="deleteOrder(${o.id})">Borrar</button></div></div>`).join("") || "<p style='color:var(--muted);'>Sin pedidos.</p>";
}
function setStatus(id, status) { if (!isAdminAccount()) return; const b = bookings.find(x => x.id === id); if (!b) return; b.status = status; if (status === "Completada") b.paidDate = getLocalTodayISO(); setStore("ab_bookings", bookings); cloudSave("bookings", b.id, b); renderAdmin(); updateNotifCounters(); triggerPushEvent("booking_status", { id, status, phone: b.phone, name: b.name }); }
function deleteBooking(id) { if (!isAdminAccount()) return; bookings = bookings.filter(x => x.id !== id); setStore("ab_bookings", bookings); cloudDelete("bookings", id); renderAdmin(); updateNotifCounters(); }
function setOrderStatus(id, status) { if (!isAdminAccount()) return; const o = orders.find(x => x.id === id); if (!o) return; o.status = status; setStore("ab_orders", orders); cloudSave("orders", o.id, o); renderAdmin(); updateNotifCounters(); triggerPushEvent("order_status", { id, status, phone: o.buyerPhone, name: o.buyerName }); }
function deleteOrder(id) { if (!isAdminAccount()) return; orders = orders.filter(x => x.id !== id); setStore("ab_orders", orders); cloudDelete("orders", id); renderAdmin(); updateNotifCounters(); }
function addExpense() { if (!isAdminAccount()) return; const desc = document.getElementById("expDesc").value.trim(), amount = parseFloat(document.getElementById("expAmt").value); if (!desc || amount <= 0) return; expenses.push({ date: getLocalTodayISO(), desc, amount }); setStore("ab_expenses", expenses); renderAdmin(); }
function togglePauseDate() { if (!isAdminAccount()) return; const d = document.getElementById("pauseDateInput").value; if (!d) return; pausedDates = pausedDates.includes(d) ? pausedDates.filter(x => x !== d) : [...pausedDates, d]; setStore("ab_paused", pausedDates); renderAdmin(); renderTimes(); }
function generateQR() { document.getElementById("qrImg").src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(getEffectivePublicUrl())}`; document.getElementById("qrBox").style.display = "block"; }
function exportBackup() { if (!isAdminAccount()) return; const blob = new Blob([JSON.stringify({ settings, notifPrefs, services, bookings, orders, expenses, pausedDates, gallery, products, reviews, barbers, publicPageCfg }, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `respaldo-barber-${getLocalTodayISO()}.json`; a.click(); }
function importBackup(e) {
  if (!isAdminAccount()) return; const f = e.target.files[0]; if (!f) return; const r = new FileReader();
  r.onload = async ev => {
    try {
      const d = JSON.parse(ev.target.result);
      if (d.settings) { settings = { ...DEFAULT_SETTINGS, ...d.settings }; setStore("ab_settings", settings); await cloudSave("settings", 1, settings); }
      if (d.notifPrefs) { notifPrefs = { ...DEFAULT_NOTIF_PREFS, ...d.notifPrefs }; setStore(NOTIF_PREFS_KEY, notifPrefs); }
      if (Array.isArray(d.services)) { services = d.services; setStore("ab_services", services); for (const s of services) await cloudSave("services", s.id, s); }
      if (Array.isArray(d.products)) { products = d.products; setStore("ab_products", products); for (const p of products) await cloudSave("products", p.id, p); }
      if (Array.isArray(d.bookings)) { bookings = d.bookings; setStore("ab_bookings", bookings); for (const b of bookings) await cloudSave("bookings", b.id, b); }
      if (Array.isArray(d.orders)) { orders = d.orders; setStore("ab_orders", orders); for (const o of orders) await cloudSave("orders", o.id, o); }
      if (Array.isArray(d.expenses)) { expenses = d.expenses; setStore("ab_expenses", expenses); }
      if (Array.isArray(d.pausedDates)) { pausedDates = d.pausedDates; setStore("ab_paused", pausedDates); }
      if (Array.isArray(d.gallery)) { gallery = d.gallery.map(sanitizeImgUrl).filter(Boolean); setStore("ab_gallery", gallery); }
      if (Array.isArray(d.reviews)) { reviews = d.reviews; setStore("ab_reviews", reviews); for (const rv of reviews) await cloudSave("reviews", rv.id || Date.now(), rv); }
      if (Array.isArray(d.barbers)) { barbers = d.barbers; setStore("ab_barbers", barbers); for (const br of barbers) await cloudSave("barbers", br.id, br); }
      if (d.publicPageCfg) { publicPageCfg = { ...publicPageCfg, ...d.publicPageCfg }; setStore("ab_public_page", publicPageCfg); }
      applySettingsToUI(); renderPublicPageCard(); renderServices(); renderShop(); renderGallery(); renderReviews(); renderAdmin(); showToast("Restaurado.");
    } catch { showToast("Archivo inválido."); }
    e.target.value = "";
  }; r.readAsText(f);
}

let deferredPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; });
function downloadApp() { toggleSideMenu(false); if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.then(() => { deferredPrompt = null; }); } else showToast("Android: 3 puntos > Instalar aplicación."); }
if ("serviceWorker" in navigator) { window.addEventListener("load", () => { navigator.serviceWorker.register("service-worker.js").then(() => refreshPushDeviceStatus()).catch(() => {}); }); }

const initialHash = window.location.hash.replace("#", "");
syncAuthLockUI();
openPage(isAuthenticated() && VALID_PAGES.includes(initialHash) ? initialHash : "inicio", false);
applySettingsToUI(); renderPublicPageCard(); renderLoyaltyStamps(0); renderServices(); renderShop(); renderGallery(); renderReviews(); syncFromSupabase();
