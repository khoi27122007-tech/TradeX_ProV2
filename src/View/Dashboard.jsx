export default function Dashboard({ store }) {
  const {
    vndBalance,
    usdtBalance,
    price,
    position,
    priceChange,
    priceChangePercent,
    marketStatus,
    lastSync,
    transactions,
    usdToVnd,
    notice,
    clearNotice
  } = store;

  return (
    <div className="page-grid">
      {notice ? (
        <div className={`notice-banner ${notice.type}`}>
          <span>{notice.text}</span>
          <button onClick={clearNotice}>Dong</button>
        </div>
      ) : null}

      <section className="hero-card">
        <div>
          <p className="eyebrow">Tong quan san giao dich</p>
          <h1>Nap VND, doi sang USDT va giao dich BTC/USDT theo gia thi truong realtime.</h1>
        </div>
        <div className="hero-stats">
          <div className="stat-chip">
            <span>Trang thai</span>
            <strong>{marketStatus}</strong>
          </div>
          <div className="stat-chip">
            <span>Dong bo luc</span>
            <strong>{lastSync}</strong>
          </div>
        </div>
      </section>

      <section className="card-grid">
        <Card title="Vi VND" value={`${vndBalance.toLocaleString("vi-VN")} VND`} />
        <Card title="Vi USDT" value={`${usdtBalance.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`} />
        <Card title="Ty gia USDT" value={`${usdToVnd.toLocaleString("vi-VN")} VND`} />
        <Card title="Vi the" value={position} />
        <Card title="BTC hien tai" value={`$${price.toLocaleString("en-US", { maximumFractionDigits: 2 })}`} />
        <Card
          title="Bien dong"
          value={`${priceChange >= 0 ? "+" : ""}${priceChange.toFixed(2)} USD (${priceChangePercent.toFixed(2)}%)`}
          positive={priceChange >= 0}
        />
      </section>

      <section className="panel two-columns">
        <div>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Dong gia</p>
              <h2>Gia thi truong realtime</h2>
            </div>
            <div className={`price-badge ${priceChange >= 0 ? "up" : "down"}`}>
              {priceChange >= 0 ? "Uptrend" : "Downtrend"}
            </div>
          </div>

          <div className="ticker-line">
            <strong>$ {price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</strong>
            <span className={priceChange >= 0 ? "text-up" : "text-down"}>
              {priceChange >= 0 ? "+" : ""}
              {priceChange.toFixed(2)} USD
            </span>
          </div>
        </div>

        <div>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Lich su</p>
              <h2>Giao dich gan day</h2>
            </div>
          </div>

          <div className="history-list">
            {transactions.slice(0, 5).map((item) => (
              <article className="history-row" key={item.id}>
                <div>
                  <strong>{item.type.toUpperCase()}</strong>
                  <p>{item.note}</p>
                </div>
                <div className="history-amount">
                  <strong>
                    {item.amount.toLocaleString(item.currency === "VND" ? "vi-VN" : "en-US", {
                      maximumFractionDigits: item.currency === "VND" ? 0 : 2
                    })}{" "}
                    {item.currency}
                  </strong>
                  <span>{item.time}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Card({ title, value, positive }) {
  return (
    <article className="metric-card">
      <p>{title}</p>
      <h2 className={positive === undefined ? "" : positive ? "text-up" : "text-down"}>{value}</h2>
    </article>
  );
}
