import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const reviews = [
  { name: 'Sarah C.', age: 28, date: '2024-12-08', text: 'Amazing atmosphere! The live jazz was incredible and the wine selection was perfect for a romantic evening. Will definitely be back!', stars: 5, helpful: 12 },
  { name: 'Sophie M.', age: 27, date: '2024-12-10', text: 'Perfect date spot! Intimate setting, great music, and the staff was so attentive. My partner and I had an unforgettable night.', stars: 5, helpful: 8 },
  { name: 'Ava S.', age: 29, date: '2024-12-05', text: 'Great venue for a date night. The music was wonderful but it was a bit crowded. Still highly recommend!', stars: 4, helpful: 5 },
  { name: 'Emily K.', age: 30, date: '2024-12-01', text: 'Lovely evening. Would come back.', stars: 5, helpful: 3 },
];

export default function Reviews() {
  const location = useLocation();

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
        <h1 style={{ margin: '0 0 4px' }}>Reviews & Ratings</h1>
        <p style={{ color: '#a1a1aa', margin: '0 0 24px' }}>Feedback from Kindred couples</p>

        <div style={{ background: 'linear-gradient(135deg, #4c1d95, #6d28d9)', borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '48px', fontWeight: 700 }}>4.8</div>
              <div style={{ color: '#fbbf24' }}>★★★★★</div>
              <div style={{ fontSize: '13px', color: '#ddd6fe' }}>Based on 4 reviews</div>
            </div>
            <div style={{ flex: 1 }}>
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', fontSize: '13px' }}>
                  <span>{star}★</span>
                  <div style={{ flex: 1, height: '6px', background: '#374151', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: star === 5 ? '75%' : star === 4 ? '25%' : '0%', height: '100%', background: '#fbbf24' }} />
                  </div>
                  <span style={{ width: '40px', textAlign: 'right' }}>{star === 5 ? '3 (75%)' : star === 4 ? '1 (25%)' : '0 (0%)'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <h2 style={{ margin: '0 0 16px' }}>Recent Reviews ({reviews.length})</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {reviews.map((r) => (
            <div key={r.name} style={{ background: '#18181b', border: '1px solid #27272a', borderRadius: '12px', padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div>
                  <strong>{r.name}, {r.age}</strong>
                  <div style={{ fontSize: '12px', color: '#a1a1aa' }}>Visited {r.date}</div>
                </div>
                <div style={{ color: '#fbbf24' }}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</div>
              </div>
              <p style={{ margin: '0 0 8px', fontSize: '14px', lineHeight: 1.4 }}>{r.text}</p>
              <div style={{ fontSize: '12px', color: '#9ca3af' }}>{r.helpful} found helpful</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
