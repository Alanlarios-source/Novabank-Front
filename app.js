// ============================================================================
// ESTADO GLOBAL DE LA APLICACIÓN
// ============================================================================
let currentUser = null;
let allMovements = [];
let adminClientsCache = [];
let transferAmountStr = "0";
let selectedRecipient = null;
let hideBalance = false;
let showCardSensitive = false;
let isPhysicalCard = false;

// ============================================================================
// DICCIONARIO DE ÍCONOS SVG (NovaBank UI)
// ============================================================================
const ICONS = {
  arrowLeft: '<path d="m15 18-6-6 6-6" />',
  arrowUpRight: '<path d="M7 17 17 7" /><path d="M7 7h10v10" />',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" />',
  card: '<rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18" />',
  chart: '<path d="M4 19V9" /><path d="M10 19V5" /><path d="M16 19v-7" /><path d="M22 19H2" />',
  check: '<path d="m5 12 4 4L19 6" />',
  chevron: '<path d="m9 18 6-6-6-6" />',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />',
  dots: '<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />',
  download: '<path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" />',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" />',
  eyeOff: '<path d="m3 3 18 18" /><path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c6 0 9.5 6 9.5 6a15 15 0 0 1-2.1 2.7" /><path d="M6.6 6.7C4 8.4 2.5 12 2.5 12s3.5 6 9.5 6a9 9 0 0 0 3-.5" />',
  home: '<path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" />',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />',
  plus: '<path d="M12 5v14M5 12h14" />',
  profile: '<circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />',
  search: '<circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />',
  send: '<path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />',
  settings: '<circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" />',
  trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14" />',
  wallet: '<path d="M4 6h15a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13" /><path d="M16 12h5v4h-5a2 2 0 0 1 0-4Z" />',
  wifi: '<path d="M7 11a7 7 0 0 1 10 0" /><path d="M9.5 14a3.5 3.5 0 0 1 5 0" /><circle cx="12" cy="17" r=".7" fill="currentColor" />'
};

function renderIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const name = el.getAttribute("data-icon");
    const size = el.getAttribute("data-size") || "22";
    if (ICONS[name]) {
      el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
    }
  });
}

// ============================================================================
// CLIENTE AJAX (FETCH API) HACIA controllers/ApiController.php
// ============================================================================
async function apiRequest(action, data = {}) {
  try {
    const response = await fetch(`controllers/ApiController.php?action=${encodeURIComponent(action)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    return await response.json();
  } catch (error) {
    return { status: false, message: "Error de comunicación con el servidor PHP/MySQL." };
  }
}

function showAlert(message, isSuccess = true) {
  const toastEl = document.getElementById("global-toast");
  const msgEl = document.getElementById("global-toast-msg");
  msgEl.textContent = message;

  if (isSuccess) {
    toastEl.classList.remove("toast-error");
  } else {
    toastEl.classList.add("toast-error");
  }

  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 4500 });
  toast.show();
}

// ============================================================================
// NAVEGACIÓN ENTRE VISTAS SPA (VERSIÓN WEB)
// ============================================================================
function navigateTo(viewId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(viewId);
  if (target) target.classList.add("active");

  const clientNav = document.getElementById("client-nav");
  const adminNav = document.getElementById("admin-nav");

  const clientScreens = ["view-home", "view-cards", "view-activity", "view-deposit", "view-profile", "view-transfer"];
  const adminScreens = ["view-admin", "view-client-detail"];

  if (currentUser && currentUser.role === "client" && clientScreens.includes(viewId)) {
    adminNav.classList.add("d-none");
    if (viewId === "view-transfer" && window.innerWidth < 992) {
      clientNav.classList.add("d-none");
    } else {
      clientNav.classList.remove("d-none");
    }

    document.querySelectorAll("#client-nav [data-nav]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === viewId);
    });
  } else if (currentUser && currentUser.role === "admin" && adminScreens.includes(viewId)) {
    clientNav.classList.add("d-none");
    adminNav.classList.remove("d-none");
  } else {
    clientNav.classList.add("d-none");
    adminNav.classList.add("d-none");
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function formatMoneyParts(value) {
  const num = parseFloat(value || 0);
  const formatted = num.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [intPart, decPart] = formatted.split(".");
  return { intPart, decPart, full: `$${formatted}` };
}

function formatAccountNumber(acc) {
  if (!acc) return "4001-0000-0000";
  const clean = String(acc).replace(/\D/g, "");
  return clean.replace(/(\d{4})(?=\d)/g, "$1-");
}

function getInitials(name) {
  if (!name) return "NB";
  const parts = name.trim().split(/[\s_]+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// ============================================================================
// AUTENTICACIÓN (LOGIN, REGISTRO, LOGOUT)
// ============================================================================
function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  const isPwd = input.type === "password";
  input.type = isPwd ? "text" : "password";
  btn.innerHTML = `<span data-icon="${isPwd ? "eyeOff" : "eye"}" data-size="20"></span>`;
  renderIcons(btn);
}

function toggleAdminSwitch() {
  const checkbox = document.getElementById("reg-is-admin");
  const sw = document.getElementById("reg-admin-switch");
  const codeGroup = document.getElementById("admin-code-group");

  checkbox.checked = !checkbox.checked;
  sw.classList.toggle("on", checkbox.checked);
  sw.setAttribute("aria-checked", checkbox.checked ? "true" : "false");

  if (checkbox.checked) {
    codeGroup.classList.remove("d-none");
  } else {
    codeGroup.classList.add("d-none");
    document.getElementById("reg-admin-code").value = "";
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const btn = document.getElementById("btn-submit-register");
  btn.disabled = true;

  const payload = {
    username: document.getElementById("reg-username").value.trim(),
    password: document.getElementById("reg-password").value,
    phone: document.getElementById("reg-phone").value.trim(),
    is_admin: document.getElementById("reg-is-admin").checked,
    admin_code: document.getElementById("reg-admin-code").value.trim()
  };

  const res = await apiRequest("register", payload);
  btn.disabled = false;
  showAlert(res.message, res.status);

  if (res.status) {
    document.getElementById("form-register").reset();
    if (document.getElementById("reg-is-admin").checked) toggleAdminSwitch();
    document.getElementById("login-username").value = payload.username;
    navigateTo("view-login");
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const btn = document.getElementById("btn-submit-login");
  btn.disabled = true;

  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  const res = await apiRequest("login", { username, password });
  btn.disabled = false;

  if (!res.status) {
    showAlert(res.message || "Credenciales incorrectas", false);
    return;
  }

  currentUser = res.user;
  document.getElementById("login-password").value = "";
  showAlert(`Bienvenido, ${currentUser.username}`, true);

  if (currentUser.role === "admin") {
    document.getElementById("admin-nav-name").textContent = currentUser.username;
    document.getElementById("admin-nav-initials").textContent = getInitials(currentUser.username);
    await loadAdminClients();
  } else {
    await renderUserDashboard();
  }
}

async function handleLogout() {
  await apiRequest("logout");
  currentUser = null;
  allMovements = [];
  selectedRecipient = null;
  transferAmountStr = "0";
  showAlert("Sesión cerrada correctamente", true);
  navigateTo("view-welcome");
}

// ============================================================================
// PANEL PRINCIPAL DEL CLIENTE (HOME)
// ============================================================================
async function refreshUserSession() {
  const res = await apiRequest("session_info");
  if (res.status && res.user) {
    currentUser = res.user;
    syncUserDataAcrossViews();
  } else {
    navigateTo("view-login");
  }
}

async function refreshAndGoHome() {
  const res = await apiRequest("session_info");
  if (res.status && res.user) {
    currentUser = res.user;
    await renderUserDashboard();
  } else {
    navigateTo("view-login");
  }
}

function syncUserDataAcrossViews() {
  if (!currentUser) return;

  const initials = getInitials(currentUser.username);
  const formattedAcc = formatAccountNumber(currentUser.account_number);
  const money = formatMoneyParts(currentUser.balance);

  // Navegación lateral
  document.getElementById("nav-user-initials").textContent = initials;
  document.getElementById("nav-user-name").textContent = currentUser.username;
  document.getElementById("nav-user-account").textContent = `Cuenta ·· ${String(currentUser.account_number).slice(-4)}`;

  // Home
  document.getElementById("home-greeting-name").textContent = currentUser.username;
  document.getElementById("home-account-number").textContent = formattedAcc;
  updateHomeBalanceUI();

  // Transferencias & Depósitos
  document.getElementById("tr-available-balance").textContent = money.full;
  document.getElementById("dep-account-label").textContent = formattedAcc;

  // Tarjetas
  document.getElementById("card-holder-name").textContent = currentUser.username.toUpperCase();
  updateCardUI();

  // Perfil
  document.getElementById("prof-initials").textContent = initials;
  document.getElementById("prof-username").textContent = currentUser.username;
  document.getElementById("prof-phone").textContent = `Tel: ${currentUser.phone || "No registrado"}`;
  document.getElementById("prof-account-number").textContent = formattedAcc;
}

function updateHomeBalanceUI() {
  if (!currentUser) return;
  const display = document.getElementById("home-balance-display");
  const eyeEl = document.getElementById("home-eye-icon");

  if (hideBalance) {
    display.innerHTML = `$••••<span>••</span>`;
    eyeEl.setAttribute("data-icon", "eyeOff");
  } else {
    const money = formatMoneyParts(currentUser.balance);
    display.innerHTML = `$${money.intPart}<span>.${money.decPart}</span>`;
    eyeEl.setAttribute("data-icon", "eye");
  }
  renderIcons(display.parentElement);
}

function toggleHomeBalance() {
  hideBalance = !hideBalance;
  updateHomeBalanceUI();
}

async function renderUserDashboard() {
  syncUserDataAcrossViews();
  navigateTo("view-home");

  const movRes = await apiRequest("movements");
  if (movRes.status) {
    allMovements = movRes.movements || [];
    renderMovementsList("home-movements-list", allMovements.slice(0, 4));
    populateFrequentContacts(allMovements);

    const receivedCount = allMovements.filter((m) => m.tipo_movimiento !== "ENVIADA").length;
    document.getElementById("home-insight-title").textContent = `${allMovements.length} movimientos totales`;
    document.getElementById("home-insight-sub").textContent = ` · ${receivedCount} abonos recibidos en tu historial`;
  }
}

function renderMovementsList(containerId, items) {
  const container = document.getElementById(containerId);
  if (!items || items.length === 0) {
    container.innerHTML = `<p class="text-muted small mb-0">No existen movimientos registrados en esta cuenta.</p>`;
    return;
  }

  container.innerHTML = items.map((m) => {
    const isSent = m.tipo_movimiento === "ENVIADA";
    const isDeposit = m.tipo_movimiento === "DEPOSITO";
    const sign = isSent ? "−" : "+";
    const amountStr = `${sign} $${parseFloat(m.cantidad).toLocaleString("es-MX", { minimumFractionDigits: 2 })}`;

    let title = "";
    let subtitle = "";
    let badgeClass = "bg-black";
    let badgeText = "TR";

    if (isSent) {
      title = m.destinatario_usuario;
      subtitle = `Enviado · Cuenta ${formatAccountNumber(m.destinatario_cuenta)} · ${m.fecha}`;
      badgeClass = "bg-black";
      badgeText = getInitials(m.destinatario_usuario);
    } else if (isDeposit) {
      title = "Depósito con código";
      subtitle = `Código ${m.origen_cuenta} · ${m.fecha}`;
      badgeClass = "bg-lime";
      badgeText = "NB";
    } else {
      title = m.origen_usuario;
      subtitle = `Recibido · ${m.fecha}`;
      badgeClass = "bg-peach";
      badgeText = getInitials(m.origen_usuario);
    }

    return `
      <div class="movement">
        <div class="movement-icon ${badgeClass}">${escapeHtml(badgeText)}</div>
        <div class="movement-copy">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(subtitle)}</span>
        </div>
        <strong class="${isSent ? "" : "positive"}">${amountStr}</strong>
      </div>
    `;
  }).join("");
}

// ============================================================================
// TRANSFERENCIAS ENTRE ASOCIADOS (BÚSQUEDA AJAX + TECLADO NUMÉRICO)
// ============================================================================
function populateFrequentContacts(movements) {
  const row = document.getElementById("tr-frequent-list");
  const uniqueMap = new Map();
  const colors = ["peach", "blue", "lime", "pink", "gray"];

  movements.forEach((m) => {
    if (m.tipo_movimiento === "ENVIADA" && !uniqueMap.has(m.destinatario_cuenta)) {
      uniqueMap.set(m.destinatario_cuenta, {
        username: m.destinatario_usuario,
        account_number: m.destinatario_cuenta
      });
    } else if (m.tipo_movimiento === "RECIBIDA" && !uniqueMap.has(m.origen_cuenta)) {
      uniqueMap.set(m.origen_cuenta, {
        username: m.origen_usuario,
        account_number: m.origen_cuenta
      });
    }
  });

  const contacts = Array.from(uniqueMap.values()).slice(0, 5);
  if (contacts.length === 0) {
    row.innerHTML = `<small class="text-muted">Escribe en el buscador para encontrar asociados.</small>`;
    return;
  }

  row.innerHTML = contacts.map((c, idx) => `
    <button type="button" onclick="selectRecipient('${escapeHtml(c.username)}', '${escapeHtml(c.account_number)}')">
      <span class="${colors[idx % colors.length]}">${escapeHtml(getInitials(c.username))}</span>
      <small>${escapeHtml(c.username)}</small>
    </button>
  `).join("");
}

async function searchRecipients() {
  const input = document.getElementById("tr-target");
  const box = document.getElementById("tr-suggestions");
  const q = input.value.trim();

  updateTransferButtonState();

  if (q.length < 1) {
    box.classList.add("d-none");
    box.innerHTML = "";
    return;
  }

  const res = await apiRequest("search_clients", { query: q });
  if (res.status && res.results && res.results.length > 0) {
    box.classList.remove("d-none");
    box.innerHTML = res.results.map((item) => `
      <div class="nb-autocomplete-item" onclick="selectRecipient('${escapeHtml(item.username)}', '${escapeHtml(item.account_number)}')">
        <div>
          <strong class="d-block">${escapeHtml(item.username)}</strong>
          <small class="text-muted">${formatAccountNumber(item.account_number)}</small>
        </div>
        <span class="badge bg-dark rounded-pill">Seleccionar</span>
      </div>
    `).join("");
  } else {
    box.classList.add("d-none");
    box.innerHTML = "";
  }
}

function selectRecipient(username, accountNumber) {
  selectedRecipient = { username, account_number: accountNumber };
  document.getElementById("tr-target").value = accountNumber;
  document.getElementById("tr-suggestions").classList.add("d-none");

  document.getElementById("tr-recipient-avatar").textContent = getInitials(username);
  document.getElementById("tr-recipient-name").textContent = username;
  document.getElementById("tr-recipient-account").textContent = `Cuenta: ${formatAccountNumber(accountNumber)}`;

  updateTransferButtonState();
}

function pressKeypad(key) {
  if (key === "back") {
    transferAmountStr = transferAmountStr.length > 1 ? transferAmountStr.slice(0, -1) : "0";
  } else if (key === ".") {
    if (!transferAmountStr.includes(".")) {
      transferAmountStr += ".";
    }
  } else {
    if (transferAmountStr.includes(".")) {
      const decimals = transferAmountStr.split(".")[1];
      if (decimals.length >= 2) return;
    }
    transferAmountStr = (transferAmountStr === "0" ? key : transferAmountStr + key).slice(0, 9);
  }

  const numVal = parseFloat(transferAmountStr || "0");
  const display = transferAmountStr.endsWith(".")
    ? Number(transferAmountStr.slice(0, -1)).toLocaleString("es-MX") + "."
    : numVal.toLocaleString("es-MX", { maximumFractionDigits: 2 });

  document.getElementById("tr-amount-text").textContent = display;
  updateTransferButtonState();
}

function updateTransferButtonState() {
  const amount = parseFloat(transferAmountStr || "0");
  const target = document.getElementById("tr-target").value.trim();
  const btn = document.getElementById("btn-submit-transfer");
  btn.disabled = !(amount > 0 && target.length > 0);
}

function clearTransferForm() {
  transferAmountStr = "0";
  selectedRecipient = null;
  document.getElementById("tr-amount-text").textContent = "0";
  document.getElementById("tr-target").value = "";
  document.getElementById("tr-concept").value = "";
  document.getElementById("tr-concept-count").textContent = "0/30";
  document.getElementById("tr-recipient-avatar").textContent = "?";
  document.getElementById("tr-recipient-name").textContent = "Selecciona un destinatario";
  document.getElementById("tr-recipient-account").textContent = "Usa el buscador superior";
  document.getElementById("tr-suggestions").classList.add("d-none");
  updateTransferButtonState();
}

async function submitTransfer() {
  const target = selectedRecipient ? selectedRecipient.account_number : document.getElementById("tr-target").value.trim();
  const amount = parseFloat(transferAmountStr || "0");
  const concept = document.getElementById("tr-concept").value.trim();
  const btn = document.getElementById("btn-submit-transfer");

  btn.disabled = true;
  const res = await apiRequest("transfer", { target, amount, concept });
  btn.disabled = false;

  showAlert(res.message, res.status);
  if (res.status) {
    clearTransferForm();
    await refreshAndGoHome();
  }
}

// ============================================================================
// DEPÓSITOS MEDIANTE CÓDIGO DE VALIDACIÓN
// ============================================================================
function selectDepositPreset(amount, suggestedCode) {
  document.getElementById("dep-amount").value = amount.toFixed(2);
  const codeInput = document.getElementById("dep-code");
  if (!codeInput.value.trim()) {
    codeInput.placeholder = `Ej: ${suggestedCode}`;
  }
}

async function submitDeposit() {
  const amount = parseFloat(document.getElementById("dep-amount").value);
  const code = document.getElementById("dep-code").value.trim();
  const btn = document.getElementById("btn-submit-deposit");

  if (!amount || amount <= 0 || !code) {
    showAlert("Ingresa un monto válido y el código de validación.", false);
    return;
  }

  btn.disabled = true;
  const res = await apiRequest("deposit", { amount, code });
  btn.disabled = false;

  showAlert(res.message, res.status);
  if (res.status) {
    document.getElementById("dep-amount").value = "";
    document.getElementById("dep-code").value = "";
    await refreshAndGoHome();
  }
}

// ============================================================================
// ACTIVIDAD Y HISTORIAL DE MOVIMIENTOS
// ============================================================================
async function openUserMovements() {
  navigateTo("view-activity");
  const res = await apiRequest("movements");
  if (!res.status) {
    showAlert(res.message || "No se pudieron cargar los movimientos", false);
    return;
  }

  allMovements = res.movements || [];
  updateActivityStats(allMovements);
  renderMovementsList("activity-movements-list", allMovements);
}

function updateActivityStats(movements) {
  let sentTotal = 0;
  let receivedTotal = 0;
  let depositTotal = 0;

  movements.forEach((m) => {
    const val = parseFloat(m.cantidad || 0);
    if (m.tipo_movimiento === "ENVIADA") sentTotal += val;
    else if (m.tipo_movimiento === "RECIBIDA") receivedTotal += val;
    else if (m.tipo_movimiento === "DEPOSITO") depositTotal += val;
  });

  const grandTotal = sentTotal + receivedTotal + depositTotal;
  const money = formatMoneyParts(grandTotal);

  document.getElementById("act-total-volume").innerHTML = `$${money.intPart}<span>.${money.decPart}</span>`;
  document.getElementById("act-badge-count").textContent = `${movements.length} operaciones`;
  document.getElementById("act-donut-total").textContent = movements.length;

  const pctSent = grandTotal > 0 ? Math.round((sentTotal / grandTotal) * 100) : 33;
  const pctRec = grandTotal > 0 ? Math.round((receivedTotal / grandTotal) * 100) : 33;
  const pctDep = grandTotal > 0 ? Math.max(0, 100 - pctSent - pctRec) : 34;

  document.getElementById("act-legend-sent").textContent = `${formatMoneyParts(sentTotal).full} · ${pctSent}%`;
  document.getElementById("act-legend-received").textContent = `${formatMoneyParts(receivedTotal).full} · ${pctRec}%`;
  document.getElementById("act-legend-deposits").textContent = `${formatMoneyParts(depositTotal).full} · ${pctDep}%`;

  const stop1 = pctSent;
  const stop2 = pctSent + pctRec;
  document.getElementById("act-donut-chart").style.background =
    `conic-gradient(#000 0 ${stop1}%, #b8f25a ${stop1}% ${stop2}%, #c5c5c7 ${stop2}% 100%)`;
}

function filterMovements(type, btn) {
  document.querySelectorAll(".filter-tabs button").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  if (type === "ALL") {
    renderMovementsList("activity-movements-list", allMovements);
  } else if (type === "IN") {
    renderMovementsList("activity-movements-list", allMovements.filter((m) => m.tipo_movimiento !== "ENVIADA"));
  } else {
    renderMovementsList("activity-movements-list", allMovements.filter((m) => m.tipo_movimiento === "ENVIADA"));
  }
}

// ============================================================================
// TARJETAS Y PERFIL
// ============================================================================
function switchCardType(physical) {
  isPhysicalCard = physical;
  document.getElementById("tab-card-virtual").classList.toggle("active", !physical);
  document.getElementById("tab-card-physical").classList.toggle("active", physical);
  document.getElementById("dot-virtual").classList.toggle("active", !physical);
  document.getElementById("dot-physical").classList.toggle("active", physical);

  const cardEl = document.getElementById("nb-bank-card");
  const logoEl = document.getElementById("card-brand-logo");
  cardEl.classList.toggle("physical", physical);
  logoEl.classList.toggle("text-white", !physical);
}

function toggleCardDetails() {
  showCardSensitive = !showCardSensitive;
  updateCardUI();
}

function updateCardUI() {
  const acc = currentUser ? String(currentUser.account_number) : "400100000000";
  const last4 = acc.slice(-4);
  const formattedFull = acc.replace(/(\d{4})(?=\d)/g, "$1  ");

  document.getElementById("card-number-display").textContent = showCardSensitive
    ? formattedFull
    : `••••  ••••  ${last4}`;
  document.getElementById("card-expiry-display").textContent = showCardSensitive ? "08/29" : "••/••";
  document.getElementById("card-cvv-display").textContent = showCardSensitive ? "842" : "•••";

  document.getElementById("card-reveal-text").textContent = showCardSensitive ? "Ocultar datos" : "Mostrar datos";
  const iconEl = document.getElementById("card-reveal-icon");
  iconEl.setAttribute("data-icon", showCardSensitive ? "eyeOff" : "eye");
  renderIcons(iconEl.parentElement);
}

function toggleCardSwitch(switchId) {
  const el = document.getElementById(switchId);
  const active = el.classList.toggle("on");
  el.setAttribute("aria-checked", active ? "true" : "false");
  showAlert(
    switchId === "toggle-freeze"
      ? (active ? "Tarjeta congelada temporalmente" : "Tarjeta reactivada")
      : "Configuración de límite actualizada",
    true
  );
}

function copyAccountNumber() {
  if (!currentUser) return;
  navigator.clipboard?.writeText(currentUser.account_number);
  const textEl = document.getElementById("prof-copy-text");
  const iconEl = document.getElementById("prof-copy-icon");
  textEl.textContent = "¡Cuenta copiada!";
  iconEl.setAttribute("data-icon", "check");
  renderIcons(iconEl.parentElement);

  setTimeout(() => {
    textEl.textContent = "Copiar cuenta";
    iconEl.setAttribute("data-icon", "copy");
    renderIcons(iconEl.parentElement);
  }, 2000);
}

// ============================================================================
// CONSOLA ADMINISTRATIVA (DIRECTORIO Y AUDITORÍA DE CLIENTE)
// ============================================================================
async function loadAdminClients() {
  navigateTo("view-admin");
  const res = await apiRequest("admin_clients");

  if (!res.status) {
    showAlert(res.message || "Error al cargar clientes", false);
    return;
  }

  adminClientsCache = res.clients || [];
  document.getElementById("admin-kpi-count").textContent = adminClientsCache.length;

  const totalCapital = adminClientsCache.reduce((sum, c) => sum + parseFloat(c.balance || 0), 0);
  document.getElementById("admin-kpi-capital").textContent = `${formatMoneyParts(totalCapital).full} MXN`;

  renderAdminTable(adminClientsCache);
}

function renderAdminTable(clients) {
  const tbody = document.getElementById("admin-clients-tbody");
  if (!clients || clients.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4">No hay clientes registrados todavía.</td></tr>`;
    return;
  }

  tbody.innerHTML = clients.map((c) => `
    <tr>
      <td class="fw-bold">#${c.id}</td>
      <td>
        <div class="d-flex align-items-center gap-2">
          <span class="badge rounded-3 text-dark" style="background:#e9facd;">${escapeHtml(getInitials(c.username))}</span>
          <strong>${escapeHtml(c.username)}</strong>
        </div>
      </td>
      <td>${escapeHtml(c.phone)}</td>
      <td><code>${formatAccountNumber(c.account_number)}</code></td>
      <td class="fw-bold">${formatMoneyParts(c.balance).full} MXN</td>
      <td class="text-end">
        <button type="button" class="btn btn-dark btn-sm rounded-pill px-3 fw-semibold" style="font-size: 11px;" onclick="viewClientDetail(${c.id})">
          Detalles de cliente
        </button>
      </td>
    </tr>
  `).join("");
}

function filterAdminTable() {
  const q = document.getElementById("admin-filter-input").value.trim().toLowerCase();
  if (!q) {
    renderAdminTable(adminClientsCache);
    return;
  }
  const filtered = adminClientsCache.filter((c) =>
    c.username.toLowerCase().includes(q) ||
    c.phone.toLowerCase().includes(q) ||
    String(c.account_number).includes(q)
  );
  renderAdminTable(filtered);
}

async function viewClientDetail(userId) {
  const res = await apiRequest("admin_client_detail", { user_id: userId });
  if (!res.status) {
    showAlert(res.message || "No se pudo consultar el expediente", false);
    return;
  }

  document.getElementById("det-username").textContent = res.client.username;
  document.getElementById("det-account").textContent = formatAccountNumber(res.client.account_number);
  document.getElementById("det-phone").textContent = res.client.phone;
  document.getElementById("det-balance").textContent = parseFloat(res.client.balance).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const tbody = document.getElementById("det-movements-tbody");
  const movs = res.movements || [];

  if (movs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">El cliente no registra movimientos.</td></tr>`;
  } else {
    tbody.innerHTML = movs.map((m) => {
      const isSent = m.tipo_movimiento === "ENVIADA";
      const sign = isSent ? "−" : "+";
      const badgeBg = isSent ? "bg-dark text-white" : (m.tipo_movimiento === "DEPOSITO" ? "text-dark" : "bg-light text-dark border");
      const badgeStyle = m.tipo_movimiento === "DEPOSITO" ? "background:#b8f25a;" : "";

      const detailText = isSent
        ? `Enviado a ${m.destinatario_usuario} (${formatAccountNumber(m.destinatario_cuenta)})`
        : (m.tipo_movimiento === "RECIBIDA"
          ? `Recibido de ${m.origen_usuario} (${formatAccountNumber(m.origen_cuenta)})`
          : `Depósito canjeado con código ${m.origen_cuenta}`);

      return `
        <tr>
          <td>${escapeHtml(m.fecha)}</td>
          <td><span class="badge rounded-pill ${badgeBg}" style="${badgeStyle}">${escapeHtml(m.tipo_movimiento)}</span></td>
          <td class="fw-bold ${isSent ? "" : "positive"}">${sign} ${formatMoneyParts(m.cantidad).full} MXN</td>
          <td>${escapeHtml(detailText)}</td>
        </tr>
      `;
    }).join("");
  }

  navigateTo("view-client-detail");
}

// ============================================================================
// INICIALIZACIÓN AL CARGAR EL DOM
// ============================================================================
window.addEventListener("DOMContentLoaded", async () => {
  renderIcons();

  // Soporte de teclado físico en la pantalla de Transferencias
  document.addEventListener("keydown", (e) => {
    const transferActive = document.getElementById("view-transfer").classList.contains("active");
    const activeTag = document.activeElement?.tagName;
    if (!transferActive || activeTag === "INPUT") return;

    if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
      pressKeypad(e.key);
    } else if (e.key === "Backspace") {
      pressKeypad("back");
    }
  });

  // Verificar si ya existe una sesión PHP activa
  const res = await apiRequest("session_info");
  if (res.status && res.user) {
    currentUser = res.user;
    if (currentUser.role === "admin") {
      document.getElementById("admin-nav-name").textContent = currentUser.username;
      document.getElementById("admin-nav-initials").textContent = getInitials(currentUser.username);
      await loadAdminClients();
    } else {
      await renderUserDashboard();
    }
  } else {
    navigateTo("view-welcome");
  }
});