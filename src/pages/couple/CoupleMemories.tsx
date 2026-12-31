import React from 'react';
import { Link } from 'react-router-dom';

const memories = ['🍜', '🌅', '🎭', '☕', '🎨', '🌃'];

export default function CoupleMemories() {
  return (
    <div style={{ background: 'linear-gradient(180deg, #6366f1, #8b5cf6)', minHeight: '100vh', color: 'white', fontFamily: 'system-ui', paddingBottom: '70px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 0 8px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <Link to="/couple" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>🏠</div>
          <div style={{ fontSize: '12px' }}>My Home</div>
        </Link>
        <Link to="/couple/memories" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>💕</div>
          <div style={{ fontSize: '12px', fontWeight: 700 }}>Couple Memories</div>
        </Link>
        <Link to="/couple/planner" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>❤️</div>
          <div style={{ fontSize: '12px' }}>Couples Date Planner</div>
        </Link>
      </div>

      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ margin: 0 }}>Our Photos & Videos</h2>
          <button style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: '8px' }}>+ Add</button>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '10px', padding: '10px', fontSize: '13px', marginBottom: '16px' }}>
          💕 Both you and Maya can upload photos and videos to your shared gallery
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
          {memories.map((m, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '12px', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px' }}>
              {m}
            </div>
          ))}
        </div>

        <h3 style={{ margin: '0 0 12px' }}>🎬 Video Memories</h3>
        <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '16px', padding: '32px', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '8px' }}>🎥</div>
          <div style={{ fontWeight: 600 }}>No videos yet</div>
          <div style={{ fontSize: '13px', opacity: 0.8, margin: '4px 0 12px' }}>Capture your date memories together</div>
          <button style={{ background: 'rgba(255,255,255,0.3)', border: 'none', color: 'white', padding: '8px 16px', borderRadius: '8px' }}>Upload First Video</button>
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', display: 'flex', justifyContent: 'space-around', padding: '10px 0', borderTop: '1px solid #e5e7eb' }}>
        <Link to="/couple" style={{ textAlign: 'center', textDecoration: 'none', color: '#6b7280' }}>
          <div>🏠</div><div style={{ fontSize: '11px' }}>Home</div>
        </Link>
        <Link to="/couple/planner" style={{ textAlign: 'center', textDecoration: 'none', color: '#6b7280' }}>
          <div>📋</div><div style={{ fontSize: '11px' }}>Plan</div>
        </Link>
      </div>
    </div>
  );
}
