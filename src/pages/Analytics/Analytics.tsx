import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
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

const Analytics: React.FC = () => {
  const location = useLocation();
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

  const downloadReport = () => {
    const text = `Analytics Report – ${range}
Total: $${totalProjected}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${range.toLowerCase().replace(/\s/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
                <div style={{
                  width: `${(item.value / max) * 100}%`,
                  height: '100%',
                  background: item.color,
                  borderRadius: '4px',
                }} />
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

        {!isInteractive && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>QR Redemptions</div>
              <div style={{ fontSize: '22px', fontWeight: 600 }}>342 <span style={{ fontSize: '14px', color: '#22c55e' }}>+23%</span></div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Revenue (Gross)</div>
              <div style={{ fontSize: '22px', fontWeight: 600, color: '#4ade80' }}>${totalProjected.toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Revenue (Net)</div>
              <div style={{ fontSize: '22px', fontWeight: 600, color: '#4ade80' }}>${Math.round(totalProjected * 0.9).toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Average Spend</div>
              <div style={{ fontSize: '22px', fontWeight: 600, color: '#fb923c' }}>$32</div>
            </div>
          </div>
        )}

        <section className="chartSection">
          <div className="chartHeader">
            <h2>
              {range === 'Future'
                ? 'Next Week Traffic Projection & Scheduling'
                : range === 'Today'
                ? 'Hourly Traffic & Promotion Planning'
                : 'Performance Overview'}
            </h2>
            <span className="realtimeBadge">
              {range === 'Future' ? 'LIVE SIMULATION' : range === 'Today' ? 'REAL-TIME' : range}
            </span>
          </div>
          <p className="chartSubtitle">
            {isInteractive
              ? range === 'Future'
                ? 'Schedule promotions on low-traffic days. Click a day to assign a promotion and see the impact.'
                : 'Click an hour to see past promotion performance and test impact.'
              : 'Click any period to see the detailed breakdown.'}
          </p>

          <div className="chartArea">
            <div className="hourLabels">
              {labels.map((l, i) => (
                <button
                  key={l}
                  className={`hourBtn ${selectedIndex === i ? 'selected' : ''}`}
                  onClick={() => setSelectedIndex(i)}
                >
                  {l}
                </button>
              ))}
            </div>
            <div className="bars">
              {labels.map((_, i) => {
                const max = Math.max(...baseline) * 1.4;
                const height = (getValue(i) / max) * 100;
                return (
                  <div
                    key={i}
                    className={`barGroup ${selectedIndex === i ? 'selectedBar' : ''}`}
                    onClick={() => setSelectedIndex(i)}
                  >
                    <div className="bar projected" style={{ height: `${height}%` }} />
                  </div>
                );
              })}
            </div>
          </div>

          {selectedIndex !== null && isInteractive && (
            <div className="pastPanel">
              <div className="panelHeader">
                <span>Performance of Past Promotions</span>
                <button className="closeBtn" onClick={() => setSelectedIndex(null)}>✕ Close</button>
              </div>
              <p className="panelSub">
                Selected: {labels[selectedIndex]} ·{' '}
                {periodPromos[`${range}-${selectedIndex}`]
                  ? `Active: ${promotions.find(p => p.id === periodPromos[`${range}-${selectedIndex}`])?.name}`
                  : 'No promotion selected'}
              </p>
              <div className="promoGrid">
                {promotions.map((p) => (
                  <button
                    key={p.id}
                    className={`pastPromo ${periodPromos[`${range}-${selectedIndex}`] === p.id ? 'active' : ''}`}
                    style={{
                      background: periodPromos[`${range}-${selectedIndex}`] === p.id ? p.color : '#1f2937',
                      borderColor: p.color,
                    }}
                    onClick={() => setPromoForPeriod(p.id)}
                  >
                    {p.emoji} {p.name}
                    <span style={{ display: 'block', fontSize: '12px', marginTop: '4px', opacity: 0.9 }}>
                      {p.lift >= 0 ? '+' : ''}{(p.lift * 100).toFixed(0)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedIndex !== null && !isInteractive && renderPastBreakdown(selectedIndex)}
        </section>

        <section className="chartSection reportSection">
          <div className="chartHeader">
            <h2>Build Report</h2>
          </div>
          <p className="chartSubtitle">Generate a summary for your management team</p>
          <div className="reportOptions">
            <div className="reportOption">
              <div className="reportLabel">Report Period</div>
              <div className="reportValue">{range}</div>
            </div>
            <div className="reportOption">
              <div className="reportLabel">Report Type</div>
              <div className="reportValue">Performance Summary</div>
            </div>
            <div className="reportOption">
              <div className="reportLabel">Format</div>
              <div className="reportValue">Text + CSV</div>
            </div>
          </div>
          <button className="generateBtn" onClick={downloadReport}>Generate Report</button>
          <p className="reportNote">Reports are ready to share with your management team</p>
        </section>
      </main>
    </div>
  );
};

export default Analytics;
