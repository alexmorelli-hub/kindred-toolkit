import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Splash() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #1e1b4b, #4c1d95)',
      color: 'white',
      fontFamily: 'system-ui',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      textAlign: 'center'
    }}>
      <div style={{
        width: 100, height: 100, borderRadius: '50%', background: '#7c3aed',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, marginBottom: 24
      }}>😊</div>
      <h1 style={{ fontSize: 42, margin: '0 0 8px' }}>Kindred</h1>
      <p style={{ fontSize: 18, opacity: 0.85, marginBottom: 48 }}>your date night concierge</p>
      <button onClick={() => navigate('/onboarding')} style={{
        background: '#a855f7', color: 'white', border: 'none', borderRadius: 12,
        padding: '16px 48px', fontSize: 18, fontWeight: 600, cursor: 'pointer', marginBottom: 24
      }}>Get started</button>
      <button onClick={() => navigate('/')} style={{
        background: 'none', color: 'rgba(255,255,255,0.7)', border: 'none', fontSize: 15, cursor: 'pointer'
      }}>I have an account</button>
    </div>
  );
}
