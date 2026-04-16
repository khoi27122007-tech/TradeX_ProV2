const PLACEHOLDER_PAYMENT_QR = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 280">
  <rect width="280" height="280" fill="#ffffff"/>
  <rect x="18" y="18" width="72" height="72" fill="#000000"/>
  <rect x="32" y="32" width="44" height="44" fill="#ffffff"/>
  <rect x="42" y="42" width="24" height="24" fill="#000000"/>
  <rect x="190" y="18" width="72" height="72" fill="#000000"/>
  <rect x="204" y="32" width="44" height="44" fill="#ffffff"/>
  <rect x="214" y="42" width="24" height="24" fill="#000000"/>
  <rect x="18" y="190" width="72" height="72" fill="#000000"/>
  <rect x="32" y="204" width="44" height="44" fill="#ffffff"/>
  <rect x="42" y="214" width="24" height="24" fill="#000000"/>
  <g fill="#000000">
    <rect x="108" y="18" width="18" height="18"/><rect x="126" y="18" width="18" height="18"/>
    <rect x="144" y="18" width="18" height="18"/><rect x="162" y="18" width="18" height="18"/>
    <rect x="108" y="36" width="18" height="18"/><rect x="144" y="36" width="18" height="18"/>
    <rect x="108" y="54" width="18" height="18"/><rect x="126" y="54" width="18" height="18"/>
    <rect x="162" y="54" width="18" height="18"/><rect x="108" y="72" width="18" height="18"/>
    <rect x="126" y="90" width="18" height="18"/><rect x="144" y="90" width="18" height="18"/>
    <rect x="162" y="90" width="18" height="18"/><rect x="90" y="108" width="18" height="18"/>
    <rect x="108" y="108" width="18" height="18"/><rect x="144" y="108" width="18" height="18"/>
    <rect x="180" y="108" width="18" height="18"/><rect x="198" y="108" width="18" height="18"/>
    <rect x="216" y="108" width="18" height="18"/><rect x="90" y="126" width="18" height="18"/>
    <rect x="126" y="126" width="18" height="18"/><rect x="144" y="126" width="18" height="18"/>
    <rect x="180" y="126" width="18" height="18"/><rect x="216" y="126" width="18" height="18"/>
    <rect x="90" y="144" width="18" height="18"/><rect x="108" y="144" width="18" height="18"/>
    <rect x="126" y="144" width="18" height="18"/><rect x="162" y="144" width="18" height="18"/>
    <rect x="180" y="144" width="18" height="18"/><rect x="198" y="144" width="18" height="18"/>
    <rect x="90" y="162" width="18" height="18"/><rect x="126" y="162" width="18" height="18"/>
    <rect x="144" y="162" width="18" height="18"/><rect x="180" y="162" width="18" height="18"/>
    <rect x="216" y="162" width="18" height="18"/><rect x="108" y="180" width="18" height="18"/>
    <rect x="126" y="180" width="18" height="18"/><rect x="144" y="180" width="18" height="18"/>
    <rect x="162" y="180" width="18" height="18"/><rect x="180" y="180" width="18" height="18"/>
    <rect x="90" y="198" width="18" height="18"/><rect x="126" y="198" width="18" height="18"/>
    <rect x="162" y="198" width="18" height="18"/><rect x="180" y="198" width="18" height="18"/>
    <rect x="216" y="198" width="18" height="18"/><rect x="108" y="216" width="18" height="18"/>
    <rect x="126" y="216" width="18" height="18"/><rect x="144" y="216" width="18" height="18"/>
    <rect x="180" y="216" width="18" height="18"/><rect x="198" y="216" width="18" height="18"/>
    <rect x="108" y="234" width="18" height="18"/><rect x="144" y="234" width="18" height="18"/>
    <rect x="162" y="234" width="18" height="18"/><rect x="198" y="234" width="18" height="18"/>
    <rect x="216" y="234" width="18" height="18"/>
  </g>
</svg>
`)}`;
const PERSONAL_BANK_INFO = {
  bankCode: "VCB",
  bankName: "Vietcombank",
  accountNumber: "0123456789",
  accountName: "NGUYEN VAN A",
  transferNotePrefix: "NAPTIEN"
};

function buildBankQr(bankInfo, amount) {
  const code = String(bankInfo.bankCode || PERSONAL_BANK_INFO.bankCode).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const account = String(bankInfo.accountNumber || PERSONAL_BANK_INFO.accountNumber).replace(/\D/g, "");
  const name = String(bankInfo.accountName || PERSONAL_BANK_INFO.accountName).trim();
  const notePrefix = String(bankInfo.transferNotePrefix || PERSONAL_BANK_INFO.transferNotePrefix).trim() || PERSONAL_BANK_INFO.transferNotePrefix;
  const transferNote = `${notePrefix} ${amount}`;
  const query = new URLSearchParams({
    amount: String(amount),
    addInfo: transferNote,
    accountName: name
  });
  return `https://img.vietqr.io/image/${code}-${account}-compact2.png?${query.toString()}`;
}
const USDTVND = 25500;
const MAX_CANDLES = 28;

const formatTime = () =>
  new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date());

const formatAmount = (amount, currency) =>
  `${amount.toLocaleString(currency === "VND" ? "vi-VN" : "en-US", {
    maximumFractionDigits: currency === "VND" ? 0 : currency === "BTC" ? 6 : 2
  })} ${currency}`;

let ws;
let renderedRoute = "";

const state = {
  vndBalance: 12500000,
  usdtBalance: 420,
  btcBalance: 0,
  price: 67240.5,
  previousPrice: 67158.1,
  position: "NONE",
  walletAmount: "",
  convertAmount: "",
  convertBackAmount: "",
  tradeAmount: "",
  bankCode: PERSONAL_BANK_INFO.bankCode,
  bankName: PERSONAL_BANK_INFO.bankName,
  accountNumber: PERSONAL_BANK_INFO.accountNumber,
  accountName: PERSONAL_BANK_INFO.accountName,
  transferNotePrefix: PERSONAL_BANK_INFO.transferNotePrefix,
  theme: "light",
  route: window.location.hash || "#dashboard",
  marketStatus: "Mo phong realtime",
  lastSync: formatTime(),
  notice: null,
  pendingDeposit: null,
  activeOrder: null,
  candles: [],
  transactions: [
    { id: crypto.randomUUID(), type: "deposit", amount: 12000000, currency: "VND", note: "So du khoi tao vi VND", time: formatTime() },
    { id: crypto.randomUUID(), type: "convert", amount: 420, currency: "USDT", note: "Quy doi VND sang USDT", time: formatTime() }
  ]
};

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
}

function addTransaction(type, amount, currency, note) {
  state.transactions.unshift({
    id: crypto.randomUUID(),
    type,
    amount,
    currency,
    note,
    time: formatTime()
  });
}

function seedCandles() {
  let anchor = state.price - 800;
  for (let i = 0; i < MAX_CANDLES; i += 1) {
    const open = anchor;
    const close = open + (Math.random() - 0.48) * 420;
    const high = Math.max(open, close) + 60 + Math.random() * 120;
    const low = Math.min(open, close) - 60 - Math.random() * 120;
    state.candles.push({ open, high, low, close });
    anchor = close;
  }
}

function pushCandle(nextPrice) {
  const open = state.previousPrice;
  const close = nextPrice;
  const high = Math.max(open, close) + Math.random() * 70;
  const low = Math.min(open, close) - Math.random() * 70;
  state.candles.push({ open, high, low, close });
  if (state.candles.length > MAX_CANDLES) {
    state.candles.shift();
  }
}

function connectSocket() {
  ws = new WebSocket("ws://localhost:3000");

  ws.onopen = () => {
    state.marketStatus = "Dang nhan gia tu WebSocket";
    state.lastSync = formatTime();
    updateLiveUI();
  };

  ws.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      const nextPrice = Number(payload.price);
      const user = payload.users?.user1;

      if (Number.isFinite(nextPrice)) {
        state.previousPrice = state.price;
        state.price = nextPrice;
        pushCandle(nextPrice);
      }
      if (user) {
        if (Number.isFinite(user.balance)) state.vndBalance = user.balance;
        if (user.position) state.position = user.position;
      }

      state.marketStatus = "Dang nhan gia tu WebSocket";
      state.lastSync = formatTime();
      updateLiveUI();
    } catch (error) {
      console.error("Invalid websocket payload", error);
    }
  };

  ws.onerror = () => {
    state.marketStatus = "Mat ket noi server, dung ticker mo phong";
    updateLiveUI();
  };

  ws.onclose = () => {
    state.marketStatus = "Mat ket noi server, dung ticker mo phong";
    updateLiveUI();
  };
}

function sanitizeInteger(value) {
  return value.replace(/[^\d]/g, "");
}

function sanitizeDecimal(value) {
  const cleaned = value.replace(/[^\d.]/g, "");
  const firstDot = cleaned.indexOf(".");
  if (firstDot === -1) return cleaned;
  return `${cleaned.slice(0, firstDot + 1)}${cleaned.slice(firstDot + 1).replace(/\./g, "")}`;
}

function go(route) {
  window.location.hash = route;
}

function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
  renderSidebar();
}

function sendSocket(type, amount) {
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type, amount }));
  }
}

function setNotice(type, text) {
  state.notice = { type, text };
  renderNotice();
}

function clearNotice() {
  state.notice = null;
  renderNotice();
}

function updateAmount(field, value) {
  if (field === "wallet") state.walletAmount = sanitizeInteger(value);
  else if (field === "convert") state.convertAmount = sanitizeInteger(value);
  else if (field === "convert-back") state.convertBackAmount = sanitizeDecimal(value);
  else if (field === "trade") state.tradeAmount = sanitizeDecimal(value);
  else if (field === "bank-code") state.bankCode = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  else if (field === "bank-name") state.bankName = value.replace(/\r?\n/g, " ").trimStart();
  else if (field === "account-number") state.accountNumber = value.replace(/[^\d]/g, "");
  else if (field === "account-name") state.accountName = value.replace(/\r?\n/g, " ").trimStart();
  else if (field === "transfer-note-prefix") state.transferNotePrefix = value.replace(/\r?\n/g, " ").trimStart();
}

function requestDeposit() {
  const amount = Number(state.walletAmount || 0);
  const bankCode = state.bankCode.trim();
  const bankName = state.bankName.trim() || state.bankCode.trim();
  const accountNumber = state.accountNumber.replace(/\D/g, "");
  const accountName = state.accountName.trim();
  const transferNotePrefix = state.transferNotePrefix.trim() || PERSONAL_BANK_INFO.transferNotePrefix;

  if (!Number.isFinite(amount) || amount <= 0) {
    setNotice("error", "So tien nap khong hop le.");
    return;
  }
  if (!bankCode || !accountNumber || !accountName) {
    setNotice("error", "Vui long nhap ma ngan hang, so tai khoan va chu tai khoan.");
    return;
  }

  const depositInfo = {
    bankCode,
    bankName,
    accountNumber,
    accountName,
    transferNotePrefix
  };

  state.pendingDeposit = {
    amount,
    qr: buildBankQr(depositInfo, amount),
    bankName,
    accountNumber,
    accountName,
    transferNote: `${transferNotePrefix} ${amount}`,
    createdAt: formatTime()
  };
  setNotice("info", "Da tao QR nap tien. Hay chuyen khoan va bam xac nhan.");
  renderWalletQr();
  renderWalletSummary();
}

function confirmDeposit() {
  if (!state.pendingDeposit) return;
  const amount = state.pendingDeposit.amount;
  state.vndBalance += amount;
  state.pendingDeposit = null;
  addTransaction("deposit", amount, "VND", "Nap tien qua QR thanh cong");
  sendSocket("deposit", amount);
  setNotice("success", "Nap tien thanh cong, so du VND da duoc cap nhat.");
  renderWalletQr();
  renderWalletSummary();
  renderSidebar();
  renderHistoryList();
}

function cancelDeposit() {
  state.pendingDeposit = null;
  renderWalletQr();
  renderWalletSummary();
}

function withdrawVnd() {
  const amount = Number(state.walletAmount || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    setNotice("error", "So tien rut khong hop le.");
    return;
  }
  if (amount > state.vndBalance) {
    setNotice("error", "So du VND khong du!");
    return;
  }
  state.vndBalance -= amount;
  addTransaction("withdraw", amount, "VND", "Rut tien VND khoi vi");
  sendSocket("withdraw", amount);
  setNotice("success", "Rut VND thanh cong.");
  renderWalletSummary();
  renderSidebar();
  renderHistoryList();
}

function convertVndToUsdt() {
  const amount = Number(state.convertAmount || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    setNotice("error", "So tien doi sang USDT khong hop le.");
    return;
  }
  if (amount > state.vndBalance) {
    setNotice("error", "So du VND khong du de mua USDT!");
    return;
  }
  const usdt = Number((amount / USDTVND).toFixed(2));
  state.vndBalance -= amount;
  state.usdtBalance = Number((state.usdtBalance + usdt).toFixed(2));
  addTransaction("convert", usdt, "USDT", `Doi ${amount.toLocaleString("vi-VN")} VND sang USDT`);
  setNotice("success", `Da mua ${usdt.toFixed(2)} USDT thanh cong.`);
  renderWalletSummary();
  renderSidebar();
  renderHistoryList();
  updateLiveUI();
}

function convertUsdtToVnd() {
  const amount = Number(state.convertBackAmount || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    setNotice("error", "SO TIEN DOI SANG VND KHONG HOP LE.");
    return;
  }
  if (amount > state.usdtBalance) {
    setNotice("error", "SO DU KHONG KHA DUNG.");
    return;
  }
  const vnd = Math.round(amount * USDTVND);
  state.usdtBalance = Number((state.usdtBalance - amount).toFixed(2));
  state.vndBalance += vnd;
  addTransaction("convert", vnd, "VND", `DOI ${amount.toFixed(2)} USDT SANG VND`);
  setNotice("success", `DA DOI ${amount.toFixed(2)} USDT SANG ${vnd.toLocaleString("vi-VN")} VND.`);
  renderWalletSummary();
  renderSidebar();
  renderHistoryList();
  updateLiveUI();
}

function getActiveOrderPnl() {
  if (!state.activeOrder) return 0;
  const direction = state.activeOrder.side === "LONG" ? 1 : -1;
  const diffRatio = (state.price - state.activeOrder.entryPrice) / state.activeOrder.entryPrice;
  return state.activeOrder.margin * diffRatio * 10 * direction;
}

function closeActiveOrder() {
  if (!state.activeOrder) return;
  const pnl = getActiveOrderPnl();
  const settlement = Math.max(0, state.activeOrder.margin + pnl);
  state.usdtBalance = Number((state.usdtBalance + settlement).toFixed(2));
  addTransaction(
    "close",
    settlement,
    "USDT",
    `KET THUC LENH ${state.activeOrder.side} | PNL ${pnl >= 0 ? "+" : ""}${pnl.toFixed(2)} USDT`
  );
  setNotice("success", pnl >= 0 ? "KET THUC LENH THANH CONG." : "LENH DA KET THUC VA GHI NHAN LOI LO.");
  state.activeOrder = null;
  state.position = "NONE";
  renderSidebar();
  renderHistoryList();
  updateLiveUI();
}

function executeTrade(type) {
  const amount = Number(state.tradeAmount || 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    setNotice("error", "So USDT giao dich khong hop le.");
    return;
  }
  if (type === "buy") {
    if (amount > state.usdtBalance) {
      setNotice("error", "SO DU KHONG KHA DUNG.");
      return;
    }
    const btcBought = amount / state.price;
    state.usdtBalance = Number((state.usdtBalance - amount).toFixed(2));
    state.btcBalance = Number((state.btcBalance + btcBought).toFixed(6));
    addTransaction("buy", amount, "USDT", `MUA BTC TAI $${state.price.toLocaleString("en-US")}`);
    setNotice("success", `DA MUA ${btcBought.toFixed(6)} BTC.`);
  } else if (type === "sell") {
    if (state.btcBalance <= 0) {
      setNotice("error", "KHONG CO TAI SAN NAO DE THUC HIEN GIAO DICH.");
      return;
    }
    const maxSellableUsdt = state.btcBalance * state.price;
    if (amount > maxSellableUsdt) {
      setNotice("error", "SO DU KHONG KHA DUNG.");
      return;
    }
    const btcSold = amount / state.price;
    state.btcBalance = Number((state.btcBalance - btcSold).toFixed(6));
    state.usdtBalance = Number((state.usdtBalance + amount).toFixed(2));
    addTransaction("sell", amount, "USDT", `BAN BTC TAI $${state.price.toLocaleString("en-US")}`);
    state.position = "NONE";
    setNotice("success", `DA BAN ${btcSold.toFixed(6)} BTC.`);
  } else {
    if (state.activeOrder) {
      setNotice("error", "DANG CO LENH CHAY. HAY KET THUC LENH HIEN TAI TRUOC.");
      return;
    }
    if (amount > state.usdtBalance) {
      setNotice("error", "SO DU KHONG KHA DUNG.");
      return;
    }
    state.usdtBalance = Number((state.usdtBalance - amount).toFixed(2));
    state.activeOrder = {
      id: crypto.randomUUID(),
      side: type === "long" ? "LONG" : "SHORT",
      margin: amount,
      entryPrice: state.price,
      startedAt: formatTime()
    };
    state.position = state.activeOrder.side;
    addTransaction(type, amount, "USDT", `BAT DAU LENH ${state.activeOrder.side} TAI $${state.price.toLocaleString("en-US")}`);
    setNotice("success", `DA BAT DAU LENH ${state.activeOrder.side} VOI ${amount.toFixed(2)} USDT.`);
  }

  sendSocket(type, amount);
  renderSidebar();
  renderHistoryList();
  renderWalletSummary();
  updateLiveUI();
}

function handleQrError(image) {
  if (image.dataset.fallback === "done") return;
  image.dataset.fallback = "done";
  image.src = PLACEHOLDER_PAYMENT_QR;
}

function priceChange() {
  return state.price - state.previousPrice;
}

function sidebarTemplate() {
  return `
    <div>
      <div class="sidebar-topbar">
        <p class="brand-mark">TradeX Pro</p>
        <button class="theme-toggle" onclick="toggleTheme()">${state.theme === "light" ? "Dark" : "Light"}</button>
      </div>
      <h1 class="brand-title">Phong dieu khien trader</h1>
      <p class="brand-copy">Nap VND bang QR, doi VND sang USDT va giao dich BTC/USDT trong mot giao dien.</p>
    </div>
    <nav class="nav-stack">
      <button onclick="go('#dashboard')" id="nav-dashboard">Dashboard</button>
      <button onclick="go('#wallet')" id="nav-wallet">Vi tien</button>
      <button onclick="go('#trade')" id="nav-trade">Giao dich</button>
    </nav>
    <div class="sidebar-balance">
      <span>So du VND</span>
      <strong>${state.vndBalance.toLocaleString("vi-VN")} VND</strong>
    </div>
    <div class="sidebar-balance secondary">
      <span>So du USDT</span>
      <strong>${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT</strong>
    </div>
  `;
}

function renderSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;
  sidebar.innerHTML = sidebarTemplate();
  setActive(state.route);
}

function renderNotice() {
  const host = document.getElementById("notice-slot");
  if (!host) return;
  host.innerHTML = state.notice
    ? `<div class="notice-banner ${state.notice.type}"><span>${state.notice.text}</span><button onclick="clearNotice()">Dong</button></div>`
    : "";
}

function renderHistoryList(limit = state.route === "#dashboard" ? 5 : state.route === "#wallet" ? 8 : 10) {
  const host = document.getElementById("history-list");
  if (!host) return;
  host.innerHTML = state.transactions
    .slice(0, limit)
    .map(
      (item) => `
        <article class="history-row">
          <div>
            <strong>${item.type.toUpperCase()}</strong>
            <p>${item.note}</p>
          </div>
          <div class="history-amount">
            <strong>${formatAmount(item.amount, item.currency)}</strong>
            <span>${item.time}</span>
          </div>
        </article>
      `
    )
    .join("");
}

function renderWalletSummary() {
  const vnd = document.getElementById("wallet-vnd-balance");
  const usdt = document.getElementById("wallet-usdt-balance");
  const btc = document.getElementById("wallet-btc-balance");
  const rate = document.getElementById("wallet-rate");
  const pending = document.getElementById("wallet-pending");
  if (vnd) vnd.textContent = `${state.vndBalance.toLocaleString("vi-VN")} VND`;
  if (usdt) usdt.textContent = `${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`;
  if (btc) btc.textContent = `${state.btcBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} BTC`;
  if (rate) rate.textContent = `${USDTVND.toLocaleString("vi-VN")} VND`;
  if (pending) pending.textContent = state.pendingDeposit ? "Cho xac nhan QR" : "Khong co";

  const estimate = document.getElementById("convert-estimate");
  if (estimate) {
    estimate.textContent = state.convertAmount ? (Number(state.convertAmount) / USDTVND).toFixed(2) : "0.00";
  }

  const reverseEstimate = document.getElementById("convert-back-estimate");
  if (reverseEstimate) {
    reverseEstimate.textContent = state.convertBackAmount ? Math.round(Number(state.convertBackAmount) * USDTVND).toLocaleString("vi-VN") : "0";
  }
}

function renderWalletQr() {
  const host = document.getElementById("wallet-qr-slot");
  if (!host) return;
  host.innerHTML = state.pendingDeposit
    ? `
      <img class="qr-image" src="${state.pendingDeposit.qr}" alt="QR nap tien" onerror="handleQrError(this)">
      <div class="qr-meta">
        <strong>${state.pendingDeposit.amount.toLocaleString("vi-VN")} VND</strong>
        <span>Tao luc ${state.pendingDeposit.createdAt}</span>
      </div>
      <div class="bank-transfer-card">
        <p class="helper-copy">QR nay la QR ngan hang ca nhan nhan tien nap vi.</p>
        <strong>${state.pendingDeposit.bankName}</strong>
        <span>STK: ${state.pendingDeposit.accountNumber}</span>
        <span>Chu tai khoan: ${state.pendingDeposit.accountName}</span>
        <span>Noi dung: ${state.pendingDeposit.transferNote}</span>
      </div>
      <div class="action-row">
        <button class="white-btn" onclick="confirmDeposit()">Da chuyen tien</button>
        <button class="ghost-btn" onclick="cancelDeposit()">Huy</button>
      </div>
    `
    : `
      <div class="empty-state">
        <div>
          <strong>Chua co QR dang mo</strong>
          <p>Nhap so tien VND va bam Tao QR nap tien de hien ma thanh toan.</p>
        </div>
      </div>
    `;
}

function buildCandlesSvg() {
  const width = 820;
  const height = 280;
  const topPad = 18;
  const bottomPad = 22;
  const allHigh = Math.max(...state.candles.map((item) => item.high));
  const allLow = Math.min(...state.candles.map((item) => item.low));
  const range = Math.max(1, allHigh - allLow);
  const step = width / state.candles.length;
  const bodyWidth = Math.max(6, step * 0.48);

  const y = (value) => topPad + ((allHigh - value) / range) * (height - topPad - bottomPad);

  const grid = Array.from({ length: 4 }, (_, index) => {
    const yLine = topPad + ((height - topPad - bottomPad) / 3) * index;
    return `<line x1="0" y1="${yLine}" x2="${width}" y2="${yLine}" class="chart-grid-line" />`;
  }).join("");

  const candles = state.candles
    .map((item, index) => {
      const x = step * index + step / 2;
      const openY = y(item.open);
      const closeY = y(item.close);
      const highY = y(item.high);
      const lowY = y(item.low);
      const bodyY = Math.min(openY, closeY);
      const bodyHeight = Math.max(3, Math.abs(closeY - openY));
      const typeClass = item.close >= item.open ? "up" : "down";

      return `
        <g class="candle ${typeClass}">
          <line x1="${x}" y1="${highY}" x2="${x}" y2="${lowY}" class="candle-wick ${typeClass}" />
          <rect x="${x - bodyWidth / 2}" y="${bodyY}" width="${bodyWidth}" height="${bodyHeight}" rx="2" class="candle-body ${typeClass}" />
        </g>
      `;
    })
    .join("");

  return `<svg viewBox="0 0 ${width} ${height}" class="candles-svg">${grid}${candles}</svg>`;
}

function renderTradeChart() {
  const host = document.getElementById("trade-chart");
  if (!host) return;
  host.innerHTML = buildCandlesSvg();
}

function renderActiveOrder() {
  const host = document.getElementById("active-order-slot");
  if (!host) return;
  if (!state.activeOrder) {
    host.innerHTML = `
      <div class="empty-state compact">
        <div>
          <strong>CHUA CO LENH DANG CHAY</strong>
          <p>Khi vao LENH LONG hoac SHORT, thong tin lenh dang chay se hien o day.</p>
        </div>
      </div>
    `;
    return;
  }

  const pnl = getActiveOrderPnl();
  host.innerHTML = `
    <div class="active-order-card">
      <div class="active-order-top">
        <strong>${state.activeOrder.side}</strong>
        <span>${state.activeOrder.startedAt}</span>
      </div>
      <div class="active-order-grid">
        <div><span>ENTRY</span><strong>$ ${state.activeOrder.entryPrice.toLocaleString("en-US", { maximumFractionDigits: 2 })}</strong></div>
        <div><span>MARK</span><strong>$ ${state.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</strong></div>
        <div><span>MARGIN</span><strong>${state.activeOrder.margin.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT</strong></div>
        <div><span>PNL</span><strong class="${pnl >= 0 ? "text-up" : "text-down"}">${pnl >= 0 ? "+" : ""}${pnl.toFixed(2)} USDT</strong></div>
      </div>
      <div class="action-row">
        <button class="withdraw-btn" onclick="closeActiveOrder()">KET THUC LENH</button>
      </div>
    </div>
  `;
}

function renderRoute() {
  const app = document.getElementById("app");
  if (!app) return;
  renderedRoute = state.route;

  if (state.route === "#wallet") {
    app.innerHTML = `
      <div id="notice-slot"></div>
      <section class="card-grid">
        <article class="metric-card"><p>So du VND</p><h2 id="wallet-vnd-balance"></h2></article>
        <article class="metric-card"><p>So du USDT</p><h2 id="wallet-usdt-balance"></h2></article>
        <article class="metric-card"><p>So du BTC</p><h2 id="wallet-btc-balance"></h2></article>
        <article class="metric-card"><p>Ty gia quy doi</p><h2 id="wallet-rate"></h2></article>
        <article class="metric-card"><p>Lenh dang cho</p><h2 id="wallet-pending"></h2></article>
      </section>
      <section class="panel two-columns">
        <div class="wallet-form">
          <div class="panel-heading"><div><p class="eyebrow">Nap tien</p><h2>Nap VND vao vi bang QR</h2></div></div>
          <label class="field-label" for="wallet-amount">So tien nap (VND)</label>
          <input id="wallet-amount" class="input-control" type="text" inputmode="numeric" pattern="[0-9]*" value="${state.walletAmount}" oninput="updateAmount('wallet', this.value)" placeholder="Chi nhap so, vi du 500000">
          <label class="field-label" for="wallet-bank-code">Ma ngan hang</label>
          <input id="wallet-bank-code" class="input-control" type="text" value="${state.bankCode}" oninput="updateAmount('bank-code', this.value)" placeholder="Vi du VCB">
          <label class="field-label" for="wallet-bank-name">Ten ngan hang</label>
          <input id="wallet-bank-name" class="input-control" type="text" value="${state.bankName}" oninput="updateAmount('bank-name', this.value)" placeholder="Vi du Vietcombank">
          <label class="field-label" for="wallet-account-number">So tai khoan</label>
          <input id="wallet-account-number" class="input-control" type="text" value="${state.accountNumber}" oninput="updateAmount('account-number', this.value)" placeholder="Vi du 0123456789">
          <label class="field-label" for="wallet-account-name">Chu tai khoan</label>
          <input id="wallet-account-name" class="input-control" type="text" value="${state.accountName}" oninput="updateAmount('account-name', this.value)" placeholder="Vi du NGUYEN VAN A">
          <label class="field-label" for="wallet-transfer-note">Tien to noi dung</label>
          <input id="wallet-transfer-note" class="input-control" type="text" value="${state.transferNotePrefix}" oninput="updateAmount('transfer-note-prefix', this.value)" placeholder="Vi du NAPTIEN">
          <div class="action-row">
            <button class="white-btn" onclick="requestDeposit()">Tao QR nap tien</button>
            <button class="withdraw-btn" onclick="withdrawVnd()">Rut VND</button>
          </div>
          <div class="wallet-convert">
            <div class="panel-heading"><div><p class="eyebrow">Quy doi</p><h2>Doi VND sang USDT</h2></div></div>
            <label class="field-label" for="convert-amount">So tien muon doi (VND)</label>
            <input id="convert-amount" class="input-control" type="text" inputmode="numeric" pattern="[0-9]*" value="${state.convertAmount}" oninput="updateAmount('convert', this.value)" placeholder="Chi nhap so, vi du 2550000">
            <p class="helper-copy">Uoc tinh nhan duoc <strong><span id="convert-estimate"></span> USDT</strong></p>
            <div class="action-row">
              <button class="primary-btn alt" onclick="convertVndToUsdt()">Mua USDT</button>
            </div>
          </div>
          <div class="wallet-convert">
            <div class="panel-heading"><div><p class="eyebrow">Quy doi</p><h2>Doi USDT sang VND</h2></div></div>
            <label class="field-label" for="convert-back-amount">So tien muon doi (USDT)</label>
            <input id="convert-back-amount" class="input-control" type="text" inputmode="decimal" value="${state.convertBackAmount}" oninput="updateAmount('convert-back', this.value)" placeholder="Vi du 50 hoac 120.5">
            <p class="helper-copy">Uoc tinh nhan duoc <strong><span id="convert-back-estimate"></span> VND</strong></p>
            <div class="action-row">
              <button class="primary-btn alt" onclick="convertUsdtToVnd()">Ban USDT</button>
            </div>
          </div>
        </div>
        <div class="qr-panel">
          <div class="panel-heading"><div><p class="eyebrow">Thanh toan</p><h2>Ma QR chuyen khoan</h2></div></div>
          <div id="wallet-qr-slot"></div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">TAI SAN</p><h2>DANH MUC TAI SAN</h2></div></div>
        <div class="asset-grid">
          <article class="asset-card"><span>VND</span><strong>${state.vndBalance.toLocaleString("vi-VN")} VND</strong></article>
          <article class="asset-card"><span>USDT</span><strong>${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT</strong></article>
          <article class="asset-card"><span>BTC</span><strong>${state.btcBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} BTC</strong></article>
        </div>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Lich su vi</p><h2>Bien dong VND va USDT</h2></div></div>
        <div class="history-list" id="history-list"></div>
      </section>
    `;
    renderNotice();
    renderWalletSummary();
    renderWalletQr();
    renderHistoryList(8);
    return;
  }

  if (state.route === "#trade") {
    app.innerHTML = `
      <div id="notice-slot"></div>
      <section class="market-hero">
        <div>
          <p class="eyebrow">Thi truong</p>
          <h1>BTC/USDT</h1>
          <div class="ticker-line">
            <strong id="live-price"></strong>
            <span id="live-delta"></span>
          </div>
        </div>
        <div class="hero-stats">
          <div class="stat-chip"><span>Nguon gia</span><strong id="market-status"></strong></div>
          <div class="stat-chip"><span>Cap nhat</span><strong id="market-sync"></strong></div>
        </div>
      </section>
      <section class="panel chart-panel">
        <div class="panel-heading">
          <div><p class="eyebrow">Chart</p><h2>Gia BTC theo nen tang giam</h2></div>
          <div class="price-badge" id="chart-badge"></div>
        </div>
        <div id="trade-chart"></div>
      </section>
      <section class="card-grid">
        <article class="metric-card"><p>So du giao dich</p><h2 id="trade-usdt-balance"></h2></article>
        <article class="metric-card"><p>Vi the</p><h2 id="trade-position"></h2></article>
        <article class="metric-card"><p>TAI SAN BTC</p><h2 id="trade-btc-balance"></h2></article>
      </section>
      <section class="panel two-columns">
        <div class="trade-form">
          <div class="panel-heading"><div><p class="eyebrow">Dat lenh</p><h2>Giao dich bang USDT</h2></div></div>
          <label class="field-label" for="trade-amount">Gia tri lenh (USDT)</label>
          <input id="trade-amount" class="input-control" type="text" inputmode="decimal" value="${state.tradeAmount}" oninput="updateAmount('trade', this.value)" placeholder="Vi du 50 hoac 120.5">
          <div class="trade-grid">
            <button class="primary-btn" onclick="executeTrade('buy')">Buy</button>
            <button class="ghost-btn" onclick="executeTrade('sell')">Sell</button>
            <button class="primary-btn alt" onclick="executeTrade('long')">Long</button>
            <button class="ghost-btn danger" onclick="executeTrade('short')">Short</button>
          </div>
        </div>
        <div class="panel market-panel">
          <div class="panel-heading"><div><p class="eyebrow">Bang gia</p><h2>Thong tin realtime</h2></div></div>
          <div class="order-book">
            <div class="book-row"><span>Gia hien tai</span><strong id="book-price"></strong></div>
            <div class="book-row"><span>24h change</span><strong id="book-change"></strong></div>
            <div class="book-row"><span>Von kha dung</span><strong id="book-balance"></strong></div>
            <div class="book-row"><span>Vi the</span><strong id="book-position"></strong></div>
          </div>
        </div>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">LENH</p><h2>LENH DANG CHAY</h2></div></div>
        <div id="active-order-slot"></div>
      </section>
      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Khop lenh</p><h2>Nhat ky giao dich</h2></div></div>
        <div class="history-list" id="history-list"></div>
      </section>
    `;
    renderNotice();
    renderTradeChart();
    renderHistoryList(10);
    updateLiveUI();
    return;
  }

  app.innerHTML = `
    <div id="notice-slot"></div>
    <section class="hero-card">
      <div>
        <p class="eyebrow">Tong quan san giao dich</p>
        <h1>Nap VND, doi sang USDT va giao dich BTC/USDT theo gia thi truong realtime.</h1>
      </div>
      <div class="hero-stats">
        <div class="stat-chip"><span>Trang thai</span><strong id="market-status"></strong></div>
        <div class="stat-chip"><span>Dong bo luc</span><strong id="market-sync"></strong></div>
      </div>
    </section>
    <section class="card-grid">
      <article class="metric-card"><p>Vi VND</p><h2 id="dash-vnd"></h2></article>
      <article class="metric-card"><p>Vi USDT</p><h2 id="dash-usdt"></h2></article>
      <article class="metric-card"><p>Vi BTC</p><h2 id="dash-btc"></h2></article>
      <article class="metric-card"><p>Ty gia USDT</p><h2>${USDTVND.toLocaleString("vi-VN")} VND</h2></article>
      <article class="metric-card"><p>Vi the</p><h2 id="dash-position"></h2></article>
      <article class="metric-card"><p>BTC hien tai</p><h2 id="live-price"></h2></article>
      <article class="metric-card"><p>Bien dong</p><h2 id="live-delta"></h2></article>
    </section>
    <section class="panel two-columns">
      <div>
        <div class="panel-heading">
          <div><p class="eyebrow">Dong gia</p><h2>Gia thi truong realtime</h2></div>
          <div class="price-badge" id="chart-badge"></div>
        </div>
        <div class="ticker-line">
          <strong id="book-price"></strong>
          <span id="book-change"></span>
        </div>
      </div>
      <div>
        <div class="panel-heading"><div><p class="eyebrow">Lich su</p><h2>Giao dich gan day</h2></div></div>
        <div class="history-list" id="history-list"></div>
      </div>
    </section>
  `;
  renderNotice();
  renderHistoryList(5);
  updateLiveUI();
}

function updateLiveUI() {
  const delta = priceChange();
  const deltaPercent = state.previousPrice ? (delta / state.previousPrice) * 100 : 0;
  const positive = delta >= 0;
  const deltaText = `${positive ? "+" : ""}${delta.toFixed(2)} USD (${deltaPercent.toFixed(2)}%)`;
  const priceText = `$ ${state.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

  const write = (id, text, cls) => {
    const node = document.getElementById(id);
    if (!node) return;
    node.textContent = text;
    if (cls !== undefined) {
      node.className = cls;
    }
  };

  write("market-status", state.marketStatus);
  write("market-sync", state.lastSync);
  write("live-price", priceText);
  write("book-price", priceText);
  write("live-delta", deltaText, positive ? "text-up" : "text-down");
  write("book-change", deltaText, positive ? "text-up" : "text-down");
  write("dash-vnd", `${state.vndBalance.toLocaleString("vi-VN")} VND`);
  write("dash-usdt", `${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`);
  write("dash-btc", `${state.btcBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} BTC`);
  write("dash-position", state.position);
  write("trade-usdt-balance", `${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`);
  write("trade-position", state.position);
  write("trade-btc-balance", `${state.btcBalance.toLocaleString("en-US", { maximumFractionDigits: 6 })} BTC`);
  write("book-balance", `${state.usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`);
  write("book-position", state.position);

  const badge = document.getElementById("chart-badge");
  if (badge) {
    badge.textContent = positive ? "Uptrend" : "Downtrend";
    badge.className = `price-badge ${positive ? "up" : "down"}`;
  }

  if (document.getElementById("trade-chart")) {
    renderTradeChart();
  }
  if (document.getElementById("active-order-slot")) {
    renderActiveOrder();
  }
}

function setActive(route) {
  document.querySelectorAll(".sidebar button").forEach((button) => button.classList.remove("active"));
  if (route === "#dashboard") document.getElementById("nav-dashboard")?.classList.add("active");
  if (route === "#wallet") document.getElementById("nav-wallet")?.classList.add("active");
  if (route === "#trade") document.getElementById("nav-trade")?.classList.add("active");
}

function renderPage(force = false) {
  if (force || renderedRoute !== state.route) {
    renderSidebar();
    renderRoute();
    return;
  }
  renderSidebar();
  renderNotice();
  updateLiveUI();
}

seedCandles();
connectSocket();
applyTheme();

setInterval(() => {
  const drift = (Math.random() - 0.49) * 180;
  state.previousPrice = state.price;
  state.price = Number(Math.min(76000, Math.max(61000, state.price + drift)).toFixed(2));
  state.lastSync = formatTime();
  pushCandle(state.price);
  updateLiveUI();
}, 1200);

window.onhashchange = () => {
  state.route = window.location.hash || "#dashboard";
  renderPage(true);
};

renderPage(true);
