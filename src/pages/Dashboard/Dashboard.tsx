import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Dashboard() {
  const location = useLocation();
  const [showActivePromos, setShowActivePromos] = useState(true);

  const activePromos = [
    { id: '1', emoji: '🍹', title: 'Happy Hour NOW', detail: '2-for-1 drinks until closing', couples: 127, color: '#14b8a6' },
    { id: '2', emoji: '🎤', title: 'Live Music Tonight', detail: 'Special performance at 8PM - no cover charge', couples: 89, color: '#f97316' },
    { id: '3', emoji: '❤️', title: 'Date Night Special', detail: '20% off total bill for couples', couples: 156, color: '#ec4899' },
  ];

  return (
    <div style={{ background: '#09090b', color: 'white', minHeight: '100vh' }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        background: '#0f0f14',
      }}>
        <div style={{ fontWeight: 600 }}>The Jazz Room</div>
        <nav style={{ display: 'flex', gap: '20px', fontSize: '14px' }}>
          <Link to="/dashboard" style={{ color: location.pathname === '/dashboard' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Dashboard</Link>
          <Link to="/promotions" style={{ color: location.pathname === '/promotions' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Promotions</Link>
          <Link to="/toolkit" style={{ color: location.pathname.startsWith('/toolkit') ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Toolkit</Link>
          <Link to="/analytics" style={{ color: location.pathname === '/analytics' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Analytics</Link>
          <Link to="/profile" style={{ color: location.pathname === '/profile' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Profile</Link>
        </nav>
      </header>

      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ margin: 0 }}>The Jazz Room</h1>
            <p style={{ color: '#a1a1aa', margin: '4px 0 0' }}>Music Venue • 123 Main St, Downtown</p>
          </div>
          <div>
            <button style={{ background: '#9333ea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', marginRight: '8px' }}>Mobile View</button>
            <button style={{ background: '#27272a', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>Exit</button>
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #581c87, #7e22ce)',
          borderRadius: '16px',
          padding: '16px',
          marginBottom: '24px',
        }}>
          <div
            onClick={() => setShowActivePromos(!showActivePromos)}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 600 }}>Active Promotions</span>
              <span style={{ background: '#22c55e', color: 'black', fontSize: '12px', padding: '2px 8px', borderRadius: '999px', fontWeight: 600 }}>
                {activePromos.length}
              </span>
            </div>
            <span style={{ fontSize: '18px' }}>{showActivePromos ? '▲' : '▼'}</span>
          </div>

          {showActivePromos && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
              {activePromos.map((p) => (
                <div key={p.id} style={{
                  background: p.color,
                  borderRadius: '12px',
                  padding: '14px',
                  color: 'white',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{p.emoji}</span>
                    <span style={{ background: 'rgba(255,255,255,0.3)', borderRadius: '999px', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>✓</span>
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: '4px' }}>{p.title}</div>
                  <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '12px' }}>{p.detail}</div>
                  <button style={{
                    background: 'rgba(0,0,0,0.25)',
                    border: 'none',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}>
                    Notify {p.couples} couples
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <h3 style={{ color: '#a1a1aa' }}>TODAY ★ 4.8</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' }}>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>QR Redemptions</div><div style={{ fontSize: '24px', color: '#4ade80' }}>12</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Revenue (Gross)</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$380</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Revenue (Net)</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$342</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Avg Spend</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$32</div></div>
        </div>

        <h3 style={{ color: '#a1a1aa' }}>LAST WEEK ★ 4.8</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' }}>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>QR Redemptions</div><div style={{ fontSize: '24px', color: '#4ade80' }}>12</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Revenue (Gross)</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$380</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Revenue (Net)</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$342</div></div>
          <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px' }}><div style={{ color: '#a1a1aa', fontSize: '12px' }}>Avg Spend</div><div style={{ fontSize: '24px', color: '#4ade80' }}>$32</div></div>
        </div>

        <h2 style={{ marginTop: '32px', color: 'white' }}>Upcoming Promotions - This Week</h2>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Quiz Night</div>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Happy Hour (For All)</div>

        <h2 style={{ marginTop: '32px', color: 'white' }}>Recent QR Redemptions</h2>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Sarah and Marcus - $45</div>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Emma and James - $38</div>

        <h2 style={{ marginTop: '32px', color: 'white' }}>Past Promotions</h2>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Happy Hour NOW - $2,350</div>
        <div style={{ background: '#18181b', padding: '16px', borderRadius: '12px', margin: '8px 0' }}>Date Night Special - $1,920</div>
      </div>
    </div>
  );
}
