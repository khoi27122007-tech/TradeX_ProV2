import { useEffect, useRef, useState } from "react";

const PAYMENT_QR_SVG = encodeURIComponent(`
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
`);

export const PLACEHOLDER_PAYMENT_QR = `data:image/svg+xml;charset=UTF-8,${PAYMENT_QR_SVG}`;
export const PERSONAL_BANK_INFO = {
  bankCode: "TCB",
  bankName: "TechcomBank",
  accountNumber: "1907 6131 8830 10",
  accountName: "NGUYEN MINH KHOI",
  transferNotePrefix: "NAPTIEN"
};

const buildPersonalBankQr = (amount) => {
  const transferNote = `${PERSONAL_BANK_INFO.transferNotePrefix} ${amount}`;
  const query = new URLSearchParams({
    amount: String(amount),
    addInfo: transferNote,
    accountName: PERSONAL_BANK_INFO.accountName
  });
  return `https://bank.qrpay.vn/${PERSONAL_BANK_INFO.bankCode}/${PERSONAL_BANK_INFO.accountNumber}?${query.toString()}`;
};

const USDTVND = 25500;
const basePrice = 67240.5;

const formatTime = (value) =>
  new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(value);

const makeTransaction = (type, amount, currency, note) => ({
  id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
  type,
  amount,
  currency,
  note,
  time: formatTime(new Date())
});

const initialState = {
  vndBalance: 12500000,
  usdtBalance: 420,
  price: basePrice,
  previousPrice: basePrice - 82.4,
  position: "NONE",
  theme: "light",
  marketStatus: "Mo phong realtime",
  lastSync: formatTime(new Date()),
  notice: null,
  pendingDeposit: null,
  transactions: [
    makeTransaction("deposit", 12000000, "VND", "So du khoi tao vi VND"),
    makeTransaction("convert", 420, "USDT", "Quy doi VND sang USDT")
  ]
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function useStore() {
  const [state, setState] = useState(initialState);
  const wsRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3000");
    wsRef.current = ws;

    ws.onopen = () => {
      setState((prev) => ({
        ...prev,
        marketStatus: "Dang nhan gia tu WebSocket",
        lastSync: formatTime(new Date())
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        const nextPrice = Number(payload.price);
        const user = payload.users?.user1;

        setState((prev) => ({
          ...prev,
          previousPrice: Number.isFinite(nextPrice) ? prev.price : prev.previousPrice,
          price: Number.isFinite(nextPrice) ? nextPrice : prev.price,
          vndBalance: Number.isFinite(user?.balance) ? user.balance : prev.vndBalance,
          position: user?.position || prev.position,
          marketStatus: "Dang nhan gia tu WebSocket",
          lastSync: formatTime(new Date())
        }));
      } catch (error) {
        console.error("Invalid websocket payload", error);
      }
    };

    ws.onerror = ws.onclose = () => {
      setState((prev) => ({
        ...prev,
        marketStatus: "Mat ket noi server, dung ticker mo phong"
      }));
    };

    const timer = setInterval(() => {
      setState((prev) => {
        const drift = (Math.random() - 0.49) * 180;
        const nextPrice = clamp(prev.price + drift, 61000, 76000);
        return {
          ...prev,
          previousPrice: prev.price,
          price: Number(nextPrice.toFixed(2)),
          lastSync: formatTime(new Date())
        };
      });
    }, 1200);

    return () => {
      clearInterval(timer);
      ws.close();
    };
  }, []);

  const sendToServer = (payload) => {
    const socket = wsRef.current;
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(payload));
    }
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light"
    }));
  };

  const setNotice = (type, text) => {
    setState((prev) => ({
      ...prev,
      notice: { type, text }
    }));
  };

  const clearNotice = () => {
    setState((prev) => ({
      ...prev,
      notice: null
    }));
  };

  const requestDeposit = (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice("error", "So tien nap khong hop le.");
      return;
    }
    setState((prev) => ({
      ...prev,
      notice: { type: "info", text: "Da tao QR nap tien. Hay chuyen khoan va bam xac nhan." },
      pendingDeposit: {
        id: `deposit-${Date.now()}`,
        amount,
        qr: buildPersonalBankQr(amount),
        bankName: PERSONAL_BANK_INFO.bankName,
        accountNumber: PERSONAL_BANK_INFO.accountNumber,
        accountName: PERSONAL_BANK_INFO.accountName,
        transferNote: `${PERSONAL_BANK_INFO.transferNotePrefix} ${amount}`,
        createdAt: formatTime(new Date())
      }
    }));
  };

  const confirmDeposit = () => {
    setState((prev) => {
      if (!prev.pendingDeposit) return prev;
      const amount = prev.pendingDeposit.amount;
      sendToServer({ type: "deposit", amount });
      return {
        ...prev,
        vndBalance: prev.vndBalance + amount,
        pendingDeposit: null,
        notice: { type: "success", text: "Nap tien thanh cong, so du VND da duoc cap nhat." },
        transactions: [
          makeTransaction("deposit", amount, "VND", "Nap tien qua QR thanh cong"),
          ...prev.transactions
        ]
      };
    });
  };

  const cancelDeposit = () => {
    setState((prev) => ({ ...prev, pendingDeposit: null }));
  };

  const withdrawVnd = (amount) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice("error", "So tien rut khong hop le.");
      return;
    }
    setState((prev) => {
      if (amount > prev.vndBalance) {
        return {
          ...prev,
          notice: { type: "error", text: "So du VND khong du!" }
        };
      }
      sendToServer({ type: "withdraw", amount });
      return {
        ...prev,
        vndBalance: prev.vndBalance - amount,
        notice: { type: "success", text: "Rut VND thanh cong." },
        transactions: [
          makeTransaction("withdraw", amount, "VND", "Rut tien VND khoi vi"),
          ...prev.transactions
        ]
      };
    });
  };

  const convertVndToUsdt = (amountVnd) => {
    if (!Number.isFinite(amountVnd) || amountVnd <= 0) {
      setNotice("error", "So tien doi sang USDT khong hop le.");
      return;
    }
    setState((prev) => {
      if (amountVnd > prev.vndBalance) {
        return {
          ...prev,
          notice: { type: "error", text: "So du VND khong du de mua USDT!" }
        };
      }
      const usdt = Number((amountVnd / USDTVND).toFixed(2));
      return {
        ...prev,
        vndBalance: prev.vndBalance - amountVnd,
        usdtBalance: Number((prev.usdtBalance + usdt).toFixed(2)),
        notice: { type: "success", text: `Da mua ${usdt.toFixed(2)} USDT thanh cong.` },
        transactions: [
          makeTransaction("convert", usdt, "USDT", `Doi ${amountVnd.toLocaleString("vi-VN")} VND sang USDT`),
          ...prev.transactions
        ]
      };
    });
  };

  const executeTrade = (type, amountUsdt) => {
    if (!Number.isFinite(amountUsdt) || amountUsdt <= 0) {
      setNotice("error", "So USDT giao dich khong hop le.");
      return;
    }
    setState((prev) => {
      const cost = type === "buy" || type === "long" ? amountUsdt : 0;
      if (cost > prev.usdtBalance) {
        return {
          ...prev,
          notice: { type: "error", text: "So du USDT khong du! Logic nay duoc bam sat Model/Vidientu::coDuKhaNang." }
        };
      }

      const nextUsdt =
        type === "buy" || type === "long"
          ? prev.usdtBalance - amountUsdt
          : prev.usdtBalance + amountUsdt;
      const position =
        type === "long" ? "LONG" : type === "short" ? "SHORT" : type === "sell" ? "NONE" : prev.position;

      sendToServer({ type, amount: amountUsdt });

      return {
        ...prev,
        usdtBalance: Number(nextUsdt.toFixed(2)),
        position,
        notice: { type: "success", text: `Da vao lenh ${type.toUpperCase()} voi ${amountUsdt.toFixed(2)} USDT.` },
        transactions: [
          makeTransaction(type, amountUsdt, "USDT", `Khop lenh ${type.toUpperCase()} tai $${prev.price.toLocaleString("en-US")}`),
          ...prev.transactions
        ]
      };
    });
  };

  const priceChange = state.price - state.previousPrice;
  const priceChangePercent = state.previousPrice ? (priceChange / state.previousPrice) * 100 : 0;

  return {
    ...state,
    usdToVnd: USDTVND,
    marketSymbol: "BTC/USDT",
    priceChange,
    priceChangePercent,
    toggleTheme,
    clearNotice,
    requestDeposit,
    confirmDeposit,
    cancelDeposit,
    withdrawVnd,
    convertVndToUsdt,
    executeTrade
  };
}
