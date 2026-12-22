import { Link, useLocation } from 'react-router-dom';

export default function Dashboard() {
  const location = useLocation();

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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0 }}>The Jazz Room</h1>
            <p style={{ color: '#a1a1aa', margin: '4px 0 0' }}>Music Venue • 123 Main St, Downtown</p>
          </div>
          <div>
            <button style={{ background: '#9333ea', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', marginRight: '8px' }}>Mobile View</button>
            <button style={{ background: '#27272a', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px' }}>Exit</button>
          </div>
        </div>

        <div style={{ background: 'linear-gradient(to right, #581c87, #7e22ce)', padding: '16px', borderRadius: '12px', margin: '24px 0' }}>
          <h2 style={{ margin: 0 }}>Active Promotions <span style={{ background: '#22c55e', color: 'black', fontSize: '12px', padding: '2px 8px', borderRadius: '999px', marginLeft: '8px' }}>3</span></h2>
          <p style={{ margin: '4px 0 0', color: '#e9d5ff' }}>3 promotions running</p>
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
