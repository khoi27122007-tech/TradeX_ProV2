import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./Dashboard";
import Sidebar from "./Sidebar";
import Trade from "./Trade";
import Wallet from "./Wallet";
import useStore from "./Store";

export default function App() {
  const store = useStore();

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar
          vndBalance={store.vndBalance}
          usdtBalance={store.usdtBalance}
          theme={store.theme}
          toggleTheme={store.toggleTheme}
        />
        <main className="page-shell">
          <Routes>
            <Route path="/" element={<Dashboard store={store} />} />
            <Route path="/wallet" element={<Wallet store={store} />} />
            <Route path="/trade" element={<Trade store={store} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
