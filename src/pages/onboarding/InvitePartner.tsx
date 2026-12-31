import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function InvitePartner() {
  const navigate = useNavigate();
  const [yourName, setYourName] = useState('');
  const [partnerName, setPartnerName] = useState('');

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #1e1b4b, #5b21b6)',
      color: 'white',
      fontFamily: 'system-ui',
      padding: '40px 24px'
    }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{
          width: 70, height: 70, borderRadius: '50%', background: '#7c3aed',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, marginBottom: 16
        }}>😊</div>
        <h1 style={{ margin: '0 0 8px' }}>Let’s get you both set up.</h1>
        <p style={{ opacity: 0.8, fontSize: 15 }}>
          Set up your side first, then invite your partner.
        </p>
      </div>

      <label style={{ display: 'block', marginBottom: 16 }}>
        <div style={{ marginBottom: 6 }}>Your name</div>
        <input
          value={yourName}
          onChange={(e) => setYourName(e.target.value)}
          placeholder="Alex"
          style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.15)', color: 'white' }}
        />
      </label>

      <label style={{ display: 'block', marginBottom: 24 }}>
        <div style={{ marginBottom: 6 }}>Partner’s name</div>
        <input
          value={partnerName}
          onChange={(e) => setPartnerName(e.target.value)}
          placeholder="Maya"
          style={{ width: '100%', padding: '12px', borderRadius: 10, border: 'none', background: 'rgba(255,255,255,0.15)', color: 'white' }}
        />
      </label>

      <button
        onClick={() => navigate('/couple')}
        style={{
          width: '100%', padding: '14px', background: '#f59e0b', color: '#1f2937',
          border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: 'pointer'
        }}
      >
        Take me to Kindred 💛
      </button>
    </div>
  );
}
