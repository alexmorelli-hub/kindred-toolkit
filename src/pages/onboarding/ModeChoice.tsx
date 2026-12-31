import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useModeStore } from '../../store/modeStore';

export default function ModeChoice() {
  const navigate = useNavigate();
  const { setMode } = useModeStore();

  const chooseSingle = () => {
    setMode('singles');
    navigate('/singles');
  };

  const chooseCouple = () => {
    setMode('couples');
    navigate('/onboarding/invite');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #1e1b4b, #4c1d95)',
      color: 'white',
      fontFamily: 'system-ui',
      padding: '40px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center'
    }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%', background: '#7c3aed',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, marginBottom: 24
      }}>😊</div>

      <h1 style={{ fontSize: 28, margin: '0 0 12px', textAlign: 'center' }}>Before we start —</h1>
      <p style={{ textAlign: 'center', opacity: 0.85, marginBottom: 32 }}>
        Are you looking for someone, or are you already with them?
      </p>

      <button onClick={chooseSingle} style={{
        width: '100%', maxWidth: 360, background: 'rgba(139,92,246,0.35)',
        border: '1px solid rgba(167,139,250,0.5)', borderRadius: 16, padding: '20px',
        color: 'white', textAlign: 'left', marginBottom: 16, cursor: 'pointer'
      }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>I’m single — find me someone</div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 6 }}>Scout finds matches for you.</div>
      </button>

      <button onClick={chooseCouple} style={{
        width: '100%', maxWidth: 360, background: 'rgba(88,28,135,0.6)',
        border: '1px solid rgba(196,181,253,0.4)', borderRadius: 16, padding: '20px',
        color: 'white', textAlign: 'left', cursor: 'pointer'
      }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>💛 We’re already together</div>
        <div style={{ fontSize: 14, opacity: 0.85, marginTop: 6 }}>Date nights and couple planning. No dating profiles.</div>
      </button>
    </div>
  );
}
