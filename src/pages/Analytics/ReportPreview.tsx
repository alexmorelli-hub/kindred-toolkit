import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Analytics.css';

type ReportData = {
  range: string;
  total: number;
  labels?: string[];
  baseline?: number[];
};

const ReportPreview: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const data = (location.state as ReportData) || { range: 'Today', total: 0, labels: [], baseline: [] };

  const [notes, setNotes] = useState('');
  const [selectedPeriods, setSelectedPeriods] = useState<number[]>([]);

  const togglePeriod = (i: number) => {
    setSelectedPeriods(prev =>
      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
    );
  };

  const shareReport = async () => {
    let text = `Analytics Report – ${data.range}\nTotal Revenue: $${data.total.toLocaleString()}\n`;
    if (selectedPeriods.length > 0 && data.labels && data.baseline) {
      text += '\nSelected Periods:\n';
      selectedPeriods.forEach(i => {
        const gross = data.baseline![i];
        const net = Math.round(gross * 0.82);
        text += `• ${data.labels![i]}: Gross $${gross.toLocaleString()} · Net $${net.toLocaleString()}\n`;
      });
    }
    if (notes) text += `\nNotes:\n${notes}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: `Analytics Report – ${data.range}`, text });
      } catch {}
    } else {
      navigator.clipboard.writeText(text);
      alert('Report copied to clipboard');
    }
  };

  const max = data.baseline && data.baseline.length > 0 ? Math.max(...data.baseline) * 1.2 : 1;

  const pieData = [
    { name: 'Happy Hour', revenue: Math.round(data.total * 0.42), color: '#22c55e' },
    { name: 'Date Night', revenue: Math.round(data.total * 0.35), color: '#a855f7' },
    { name: 'Other', revenue: Math.round(data.total * 0.23), color: '#f59e0b' },
  ];

  const renderBreakdown = (i: number) => {
    if (!data.baseline || !data.labels) return null;
    const currentGross = data.baseline[i];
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
    const itemMax = Math.max(...items.map(item => item.value));

    return (
      <div key={i} style={{ background: '#1f2937', borderRadius: '12px', padding: '12px', marginBottom: '12px' }}>
        <div style={{ fontWeight: 600, marginBottom: '10px' }}>{data.labels[i]}</div>
        {items.map((item) => (
          <div key={item.label} style={{ marginBottom: '10px' }}>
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
            <div style={{ height: '6px', background: '#111827', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(item.value / itemMax) * 100}%`, height: '100%', background: item.color, borderRadius: '4px' }} />
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="analyticsPage">
      <header className="header">
        <div className="venueName">The Jazz Room</div>
        <nav className="nav">
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#c084fc', cursor: 'pointer' }}>← Back</button>
        </nav>
      </header>

      <main className="content">
        <h1 style={{ margin: '0 0 8px' }}>Report Preview</h1>
        <p className="chartSubtitle">Review and share your report</p>

        <section className="chartSection">
          <h2 style={{ margin: '0 0 12px' }}>Summary – {data.range}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Total Revenue</div>
              <div style={{ fontSize: '20px', fontWeight: 600, color: '#4ade80' }}>${data.total.toLocaleString()}</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>Period</div>
              <div style={{ fontSize: '20px', fontWeight: 600 }}>{data.range}</div>
            </div>
          </div>
        </section>

        {data.labels && data.baseline && data.labels.length > 0 && (
          <section className="chartSection">
            <h3 style={{ margin: '0 0 12px' }}>Performance Overview</h3>
            <div className="chartArea" style={{ height: '200px' }}>
              <div className="hourLabels">
                {data.labels.map((l) => (
                  <div key={l} className="hourBtn" style={{ cursor: 'default' }}>{l}</div>
                ))}
              </div>
              <div className="bars">
                {data.baseline.map((v, i) => (
                  <div key={i} className="barGroup" style={{ position: 'relative' }}>
                    <div className="bar projected" style={{ height: `${(v / max) * 100}%` }} />
                    <div style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '10px',
                      color: '#9ca3af',
                      whiteSpace: 'nowrap',
                      marginBottom: '2px',
                    }}>
                      ${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="chartSection">
          <h3 style={{ margin: '0 0 16px' }}>Top Performing Promotions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <svg width="180" height="180" viewBox="0 0 180 180">
              {(() => {
                const total = pieData.reduce((s, d) => s + d.revenue, 0);
                let angle = -Math.PI / 2;
                return pieData.map((d) => {
                  const slice = (d.revenue / total) * 2 * Math.PI;
                  const start = angle;
                  const mid = angle + slice / 2;
                  const end = angle + slice;
                  angle = end;
                  const x1 = 90 + 65 * Math.cos(start);
                  const y1 = 90 + 65 * Math.sin(start);
                  const x2 = 90 + 65 * Math.cos(end);
                  const y2 = 90 + 65 * Math.sin(end);
                  const lx = 90 + 42 * Math.cos(mid);
                  const ly = 90 + 42 * Math.sin(mid);
                  const large = slice > Math.PI ? 1 : 0;
                  const pct = Math.round((d.revenue / total) * 100);
                  return (
                    <g key={d.name}>
                      <path d={`M 90 90 L ${x1} ${y1} A 65 65 0 ${large} 1 ${x2} ${y2} Z`} fill={d.color} />
                      <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="11" fontWeight="600">{pct}%</text>
                    </g>
                  );
                });
              })()}
            </svg>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', fontSize: '13px' }}>
              {pieData.map((p) => (
                <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: p.color }} />
                  <span>{p.name} · ${p.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {data.labels && data.labels.length > 0 && (
          <section className="chartSection">
            <h3 style={{ margin: '0 0 12px' }}>Include specific periods</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '8px' }}>
              {data.labels.map((label, i) => (
                <label key={label} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: selectedPeriods.includes(i) ? '#7c3aed' : '#1f2937',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}>
                  <input
                    type="checkbox"
                    checked={selectedPeriods.includes(i)}
                    onChange={() => togglePeriod(i)}
                    style={{ margin: 0 }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </section>
        )}

        {selectedPeriods.length > 0 && (
          <section className="chartSection">
            <h3 style={{ margin: '0 0 12px' }}>Selected Period Details</h3>
            {selectedPeriods.map(i => renderBreakdown(i))}
          </section>
        )}

        <section className="chartSection">
          <h3 style={{ margin: '0 0 8px' }}>Notes</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes for your team..."
            style={{
              width: '100%',
              minHeight: '100px',
              background: '#1f2937',
              color: 'white',
              border: '1px solid #374151',
              borderRadius: '8px',
              padding: '12px',
              resize: 'vertical',
              fontSize: '14px',
              boxSizing: 'border-box',
            }}
          />
        </section>

        <button className="generateBtn" onClick={shareReport} style={{ width: '100%', marginTop: '8px' }}>
          Share Report
        </button>
      </main>
    </div>
  );
};

export default ReportPreview;
