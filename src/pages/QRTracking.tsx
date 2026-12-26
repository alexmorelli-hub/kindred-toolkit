import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const promotions = [
  { id: 'quiz', emoji: '🧠', title: 'Quiz Night', time: 'Tomorrow, 8:00 PM', signups: '12/20', deposits: '6 · $30', hasParticipants: true },
  { id: 'happy', emoji: '🍹', title: 'Happy Hour (For All)', time: 'Friday, 5:00 PM – 7:00 PM', signups: null, deposits: null, hasParticipants: false },
  { id: 'dog', emoji: '🐶', title: 'Best Dressed Dog Contest', time: 'Saturday, 3:00 PM', signups: '8/15', deposits: '3 · $0', hasParticipants: true },
];

const participants = [
  { name: 'Sarah & Marcus', ages: '28 & 30', email: 'sarah@email.com', deposit: 'paid' },
  { name: 'Emma & James', ages: '25 & 27', email: 'emma@email.com', deposit: 'paid' },
  { name: 'Olivia & David', ages: '32 & 34', email: 'olivia@email.com', deposit: 'pending' },
  { name: 'Sophia & Liam', ages: '29 & 31', email: 'sophia@email.com', deposit: 'paid' },
];

export default function QRTracking() {
  const location = useLocation();
  const [selected, setSelected] = useState<string | null>(null);

  const promo = promotions.find(p => p.id === selected);

  return (
    <div style={{ background: '#09090b', color: 'white', minHeight: '100vh' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', background: '#0f0f14' }}>
        <div style={{ fontWeight: 600 }}>The Jazz Room</div>
        <nav style={{ display: 'flex', gap: '20px', fontSize: '14px' }}>
          <Link to="/dashboard" style={{ color: location.pathname === '/dashboard' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Dashboard</Link>
          <Link to="/promotions" style={{ color: location.pathname === '/promotions' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Promotions</Link>
          <Link to="/toolkit" style={{ color: location.pathname.startsWith('/toolkit') ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Toolkit</Link>
          <Link to="/analytics" style={{ color: location.pathname === '/analytics' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Analytics</Link>
          <Link to="/reviews" style={{ color: location.pathname === '/reviews' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Reviews</Link>
          <Link to="/qr" style={{ color: location.pathname.startsWith('/qr') ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>QR Tracking</Link>
          <Link to="/profile" style={{ color: location.pathname === '/profile' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Profile</Link>
        </nav>
      </header>

      <main style={{ padding: '24px', maxWidth: '720px', margin: '0 auto' }}>
        {!selected ? (
          <>
            <h1 style={{ margin: '0 0 24px' }}>Promotions Management</h1>
            <div style={{ display: 'grid', gap: '12px' }}>
              {promotions.map((p) => (
                <div key={p.id} style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ fontWeight: 600 }}>{p.emoji} {p.title}</div>
                    <span style={{ background: '#16a34a', fontSize: '12px', padding: '4px 10px', borderRadius: '999px' }}>Active</span>
                  </div>
                  <div style={{ fontSize: '13px', color: '#a1a1aa', marginBottom: '8px' }}>{p.time}</div>
                  {p.signups && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '12px' }}>
                      <span>Signups: {p.signups}</span>
                      <span style={{ color: '#4ade80' }}>Deposits: {p.deposits}</span>
                    </div>
                  )}
                  {p.hasParticipants && (
                    <button onClick={() => setSelected(p.id)} style={{ width: '100%', background: '#4c1d95', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>
                      Click to manage participants →
                    </button>
                  )}
                  {!p.hasParticipants && (
                    <div style={{ fontSize: '13px', color: '#9ca3af', fontStyle: 'italic' }}>No sign-ups required for this promotion</div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setSelected(null)} style={{ background: '#27272a', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '6px', marginBottom: '16px', cursor: 'pointer' }}>
              ← Back to All Promotions
            </button>
            <h1 style={{ margin: '0 0 16px' }}>{promo?.emoji} {promo?.title} – Management</h1>
            <div style={{ background: 'linear-gradient(135deg, #4c1d95, #6d28d9)', borderRadius: '12px', padding: '20px', textAlign: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '32px' }}>{promo?.emoji}</div>
              <div style={{ fontWeight: 600, fontSize: '18px' }}>{promo?.title}</div>
              <div style={{ color: '#ddd6fe', margin: '4px 0 16px' }}>{promo?.time}</div>
              <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                <div><div style={{ fontSize: '24px', fontWeight: 700 }}>12</div><div style={{ fontSize: '12px' }}>Sign-ups</div></div>
                <div><div style={{ fontSize: '24px', fontWeight: 700, color: '#4ade80' }}>0</div><div style={{ fontSize: '12px' }}>Checked In</div></div>
                <div><div style={{ fontSize: '24px', fontWeight: 700, color: '#f472b6' }}>6</div><div style={{ fontSize: '12px' }}>Deposits Paid</div></div>
              </div>
            </div>
            <div style={{ background: '#18181b', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
              <div style={{ marginBottom: '8px' }}>➕ Add Late Arrival</div>
              <button style={{ width: '100%', background: '#2563eb', border: 'none', color: 'white', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>📷 Scan QR Code to Add Walk-in</button>
            </div>
            <h2 style={{ margin: '0 0 12px' }}>Participants ({participants.length})</h2>
            <div style={{ display: 'grid', gap: '10px' }}>
              {participants.map((p) => (
                <div key={p.name} style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '10px', padding: '12px' }}>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: '13px', color: '#a1a1aa', margin: '4px 0' }}>Ages: {p.ages} · {p.email}</div>
                  <div style={{ fontSize: '12px', color: p.deposit === 'paid' ? '#4ade80' : '#f97316', marginBottom: '8px' }}>{p.deposit === 'paid' ? '✓ Deposit Paid' : '✗ Deposit Pending'}</div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button style={{ background: '#16a34a', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Check In</button>
                    <button style={{ background: '#ea580c', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>No Show</button>
                    <button style={{ background: '#dc2626', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
