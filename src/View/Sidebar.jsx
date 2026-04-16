import { Link, useLocation } from "react-router-dom";

export default function Sidebar({ vndBalance, usdtBalance, theme, toggleTheme }) {
  const { pathname } = useLocation();

  const navItems = [
    { path: "/", label: "Dashboard" },
    { path: "/wallet", label: "Vi tien" },
    { path: "/trade", label: "Giao dich" }
  ];

  return (
    <aside className="sidebar-panel">
      <div>
        <div className="sidebar-topbar">
          <p className="brand-mark">TradeX Pro</p>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
        <h2 className="brand-title">Phong dieu khien trader</h2>
        <p className="brand-copy">Nap VND bang QR, doi VND sang USDT va giao dich BTC/USDT trong mot giao dien.</p>
      </div>

      <nav className="nav-stack">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link ${pathname === item.path ? "active" : ""}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-balance">
        <span>So du VND</span>
        <strong>{vndBalance.toLocaleString("vi-VN")} VND</strong>
      </div>

      <div className="sidebar-balance secondary">
        <span>So du USDT</span>
        <strong>{usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT</strong>
      </div>
    </aside>
  );
}
