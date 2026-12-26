import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Analytics.css';

const timeRanges = ['Today', 'Past 7 Days', '1 Month', '6 Months', 'Annual', 'Future'];

const hours = ['12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const dataByRange: Record<string, { labels: string[]; baseline: number[] }> = {
  'Today': { labels: hours, baseline: [50, 65, 80, 95, 120, 180, 280, 380, 350, 240, 160, 140] },
  'Past 7 Days': { labels: days, baseline: [2100, 1950, 2300, 2450, 2800, 3100, 2600] },
  '1 Month': { labels: weeks, baseline: [2280, 2520, 2680, 3464] },
  '6 Months': { labels: months, baseline: [32000, 34500, 31000, 38000, 41000, 39500] },
  'Annual': { labels: months, baseline: [32000, 34500, 31000, 38000, 41000, 39500] },
  'Future': { labels: days, baseline: [820, 780, 860, 920, 1100, 1250, 980] },
};

const promotions = [
  { id: 'happy', name: 'Happy Hour', lift: 0.18, color: '#22c55e', emoji: '🏆' },
  { id: 'date', name: 'Date Night', lift: 0.15, color: '#ec4899', emoji: '💕' },
  { id: 'wine', name: 'Wine Wednesday', lift: 0.12, color: '#f97316', emoji: '🍷' },
  { id: 'free', name: 'Free Entry', lift: 0.08, color: '#3b82f6', emoji: '🎟️' },
];

const topPromosByRange: Record<string, { name: string; revenue: number; color: string }[]> = {
  'Past 7 Days': [
    { name: 'Happy Hour', revenue: 1240, color: '#22c55e' },
    { name: 'Date Night', revenue: 980, color: '#a855f7' },
    { name: 'Quiz Night', revenue: 640, color: '#f59e0b' },
  ],
  '1 Month': [
    { name: 'Happy Hour', revenue: 4850, color: '#22c55e' },
    { name: 'Date Night', revenue: 3920, color: '#a855f7' },
    { name: 'Wine Wednesday', revenue: 2140, color: '#ec4899' },
  ],
  '6 Months': [
    { name: 'Happy Hour', revenue: 28600, color: '#22c55e' },
    { name: 'Date Night', revenue: 22400, color: '#a855f7' },
    { name: 'Live Music', revenue: 15800, color: '#3b82f6' },
  ],
  'Annual': [
    { name: 'Happy Hour', revenue: 54200, color: '#22c55e' },
    { name: 'Date Night', revenue: 41800, color: '#a855f7' },
    { name: 'Special Events', revenue: 29600, color: '#f59e0b' },
  ],
};

const Analytics: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [range, setRange] = useState('Today');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [periodPromos, setPeriodPromos] = useState<Record<string, string | null>>({});

  const current = dataByRange[range] || dataByRange['Today'];
  const { labels, baseline } = current;
  const isInteractive = range === 'Today' || range === 'Future';

  const getValue = (i: number) => {
    const base = baseline[i];
    if (!isInteractive) return base;
    const key = `${range}-${i}`;
    const promoId = periodPromos[key];
    const promo = promotions.find(p => p.id === promoId);
    return Math.round(base * (1 + (promo?.lift || 0)));
  };

  const setPromoForPeriod = (promoId: string) => {
    if (selectedIndex === null) return;
    const key = `${range}-${selectedIndex}`;
    setPeriodPromos(prev => ({
      ...prev,
      [key]: prev[key] === promoId ? null : promoId,
    }));
  };

  const totalProjected = baseline.reduce((sum, _, i) => sum + getValue(i), 0);

  const renderPastBreakdown = (i: number) => {
    const currentGross = baseline[i];
    const currentNet = Math.round(currentGross * 0.82);
    const pastGross = Math.round(currentGross * 0.88);
    const pastNet = Math.round(pastGross * 0.82);
    const qr = Math.round(currentGross / 28);
    const promoCost = Math.round(currentGross * 0.08);
    const grossChange = ((currentGross - pastGross) / pastGross) * 100;
    const netChange = ((currentNet - pastNet) / pastNet) * 100;

    const items = [
      { label: 'Gross Revenue', value: currentGross, change: grossChange, color: '#22c55e' },
      { label: 'Net Revenue', value: currentNet, change: netChange, color: '#4ade80' },
      { label: 'Past Gross Revenue', value: pastGross, color: '#6b7280' },
      { label: 'Past Net Revenue', value: pastNet, color: '#9ca3af' },
      { label: 'QR Code Redemptions', value: qr, color: '#3b82f6', isCount: true },
      { label: 'Promotional Cost', value: promoCost, color: '#f97316' },
    ];
    const max = Math.max(...items.map(item => item.value));

    return (
      <div className="pastPanel">
        <div className="panelHeader">
          <span>Breakdown for {labels[i]}</span>
          <button className="closeBtn" onClick={() => setSelectedIndex(null)}>✕ Close</button>
        </div>
        <div style={{ marginTop: '12px' }}>
          {items.map((item) => (
            <div key={item.label} style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                <span>{item.label}</span>
                <span>
                  {item.isCount ? item.value : `$${item.value.toLocaleString()}`}
                  {item.change !== undefined && (
                    <span style={{ marginLeft: '8px', color: item.change >= 0 ? '#22c55e' : '#ef4444', fontSize: '12px' }}>
                      {item.change >= 0 ? '+' : ''}{item.change.toFixed(1)}%
                    </span>
                  )}
                </span>
              </div>
              <div style={{ height: '8px', background: '#1f2937', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${(item.value / max) * 100}%`, height: '100%', background: item.color, borderRadius: '4px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="analyticsPage">
      <header className="header">
        <div className="venueName">The Jazz Room</div>
        <nav className="nav">
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
          <Link to="/promotions" className={location.pathname === '/promotions' ? 'active' : ''}>Promotions</Link>
          <Link to="/toolkit" className={location.pathname.startsWith('/toolkit') ? 'active' : ''}>Toolkit</Link>
          <Link to="/analytics" className={location.pathname === '/analytics' ? 'active' : ''}>Analytics</Link>
          <Link to="/qr" style={{ color: location.pathname === '/qr' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>QR Tracking</Link>
          <Link to="/reviews" style={{ color: location.pathname === '/reviews' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Reviews</Link>
          <Link to="/profile" className={location.pathname === '/profile' ? 'active' : ''}>Profile</Link>
        </nav>
      </header>

      <main className="content">
        <h1 style={{ margin: '0 0 16px' }}>Analytics</h1>

        <div className="rangeTabs">
          {timeRanges.map((r) => (
            <button
              key={r}
              className={`rangeBtn ${range === r ? 'active' : ''}`}
              onClick={() => { setRange(r); setSelectedIndex(null); }}
            >
              {r}
            </button>
          ))}
        </div>

        {range !== 'Future' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>QR Redemptions</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>342 <span style={{ fontSize: '13px', color: '#22c55e' }}>+23%</span></div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Revenue (Gross)</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#4ade80' }}>${totalProjected.toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Revenue (Net)</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#4ade80' }}>${Math.round(totalProjected * 0.82).toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Average Spend</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#fb923c' }}>$32</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Past Revenue (Gross)</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>${Math.round(totalProjected * 0.88).toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Past Revenue (Net)</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>${Math.round(totalProjected * 0.72).toLocaleString()}</div>
            </div>
          </div>
        )}

        <section className="chartSection">
          <div className="chartHeader">
            <h2>
              {range === 'Future' ? 'Next Week Traffic Projection & Scheduling' : range === 'Today' ? 'Hourly Traffic & Promotion Planning' : 'Performance Overview'}
            </h2>
            <span className="realtimeBadge">{range === 'Future' ? 'LIVE SIMULATION' : range === 'Today' ? 'REAL-TIME' : range}</span>
          </div>
          <p className="chartSubtitle">
            {isInteractive
              ? range === 'Future'
                ? 'Schedule promotions on low-traffic days. Click a day to assign a promotion and see the impact.'
                : 'Click an hour to see past promotion performance and test impact.'
              : 'Click any period to see the detailed breakdown.'}
          </p>

          <div style={{ height: '220px', display: 'flex', flexDirection: 'column', marginBottom: '8px' }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
              {labels.map((_, i) => {
                const max = Math.max(...baseline) * 1.4;
                const value = getValue(i);
                const height = (value / max) * 100;
                return (
                  <div
                    key={i}
                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', cursor: 'pointer' }}
                    onClick={() => setSelectedIndex(i)}
                  >
                    <div style={{ fontSize: '10px', color: '#9ca3af', marginBottom: '4px' }}>
                      ${value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value}
                    </div>
                    <div
                      className={`bar projected ${selectedIndex === i ? 'selectedBar' : ''}`}
                      style={{ width: '100%', height: `${height}%`, minHeight: '4px', borderRadius: '4px 4px 0 0' }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
              {labels.map((l, i) => (
                <div
                  key={l}
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    fontSize: '11px',
                    color: selectedIndex === i ? '#c084fc' : '#9ca3af',
                    cursor: 'pointer',
                  }}
                  onClick={() => setSelectedIndex(i)}
                >
                  {l}
                </div>
              ))}
            </div>
          </div>

          {selectedIndex !== null && isInteractive && (
            <div className="pastPanel">
              <div className="panelHeader">
                <span>Performance of Past Promotions</span>
                <button className="closeBtn" onClick={() => setSelectedIndex(null)}>✕ Close</button>
              </div>
              <p className="panelSub">
                Selected: {labels[selectedIndex]} · {periodPromos[`${range}-${selectedIndex}`] ? `Active: ${promotions.find(p => p.id === periodPromos[`${range}-${selectedIndex}`])?.name}` : 'No promotion selected'}
              </p>
              <div className="promoGrid">
                {promotions.map((p) => (
                  <button
                    key={p.id}
                    className={`pastPromo ${periodPromos[`${range}-${selectedIndex}`] === p.id ? 'active' : ''}`}
                    style={{ background: periodPromos[`${range}-${selectedIndex}`] === p.id ? p.color : '#1f2937', borderColor: p.color }}
                    onClick={() => setPromoForPeriod(p.id)}
                  >
                    {p.emoji} {p.name}
                    <span style={{ display: 'block', fontSize: '12px', marginTop: '4px', opacity: 0.9 }}>{(p.lift * 100).toFixed(0)}%</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedIndex !== null && !isInteractive && renderPastBreakdown(selectedIndex)}
        </section>

        {!isInteractive && topPromosByRange[range] && (
          <section className="chartSection">
            <h2 style={{ margin: '0 0 16px', fontSize: '16px' }}>Top Performing Promotions – {range}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
              <svg width="200" height="200" viewBox="0 0 200 200">
                {(() => {
                  const data = topPromosByRange[range];
                  const total = data.reduce((s, d) => s + d.revenue, 0);
                  let angle = -Math.PI / 2;
                  return data.map((d) => {
                    const slice = (d.revenue / total) * 2 * Math.PI;
                    const start = angle;
                    const mid = angle + slice / 2;
                    const end = angle + slice;
                    angle = end;
                    const x1 = 100 + 75 * Math.cos(start);
                    const y1 = 100 + 75 * Math.sin(start);
                    const x2 = 100 + 75 * Math.cos(end);
                    const y2 = 100 + 75 * Math.sin(end);
                    const lx = 100 + 50 * Math.cos(mid);
                    const ly = 100 + 50 * Math.sin(mid);
                    const large = slice > Math.PI ? 1 : 0;
                    const pct = Math.round((d.revenue / total) * 100);
                    return (
                      <g key={d.name}>
                        <path d={`M 100 100 L ${x1} ${y1} A 75 75 0 ${large} 1 ${x2} ${y2} Z`} fill={d.color} />
                        <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="12" fontWeight="600">{pct}%</text>
                      </g>
                    );
                  });
                })()}
              </svg>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', fontSize: '13px' }}>
                {topPromosByRange[range].map((p) => (
                  <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: p.color }} />
                    <span>{p.name} · ${p.revenue.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="chartSection reportSection">
          <div className="chartHeader"><h2>Build Report</h2></div>
          <p className="chartSubtitle">Generate a summary for your management team</p>
          <div className="reportOptions">
            <div className="reportOption"><div className="reportLabel">Report Period</div><div className="reportValue">{range}</div></div>
            <div className="reportOption"><div className="reportLabel">Report Type</div><div className="reportValue">Performance Summary</div></div>
            <div className="reportOption"><div className="reportLabel">Format</div><div className="reportValue">Text + CSV</div></div>
          </div>
          <button
            className="generateBtn"
            onClick={() => navigate('/analytics/report', {
              state: { range, total: totalProjected, labels, baseline }
            })}
          >
            Generate Report
          </button>
          <p className="reportNote">Reports are ready to share with your management team</p>
        </section>
      </main>
    </div>
  );
};

export default Analytics;
