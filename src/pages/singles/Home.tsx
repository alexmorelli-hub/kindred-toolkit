import React from 'react';
import { Link } from 'react-router-dom';

export default function SinglesHome() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #f472b6, #c084fc)',
      fontFamily: 'system-ui',
      color: 'white',
      padding: '16px',
      paddingBottom: '80px'
    }}>
      <div style={{
        background: '#ec4899',
        display: 'inline-block',
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: 600,
        marginBottom: 16
      }}>
        Singles
      </div>

      <section style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>What’s near me</h2>
        <Link to="/near-me" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            color: '#1f2937',
            borderRadius: '16px',
            height: '140px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 600
          }}>
            Local map + live promotions
          </div>
        </Link>
      </section>

      <section style={{ marginBottom: '24px' }}>
        <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>Plan a date</h2>
        <Link to="/planner" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            color: '#1f2937',
            borderRadius: '16px',
            padding: '16px'
          }}>
            <div style={{ fontWeight: 700, fontSize: '16px' }}>Build your evening</div>
            <div style={{ fontSize: '14px', opacity: 0.7, margin: '4px 0 12px' }}>
              Multi-stop planner with walking routes
            </div>
            <div style={{
              background: '#a855f7',
              color: 'white',
              textAlign: 'center',
              padding: '10px',
              borderRadius: '8px',
              fontWeight: 600
            }}>
              Start planning
            </div>
          </div>
        </Link>
      </section>

      <section>
        <h2 style={{ margin: '0 0 12px', fontSize: '18px' }}>Roaming</h2>
        <Link to="/roaming" style={{ textDecoration: 'none' }}>
          <div style={{
            background: 'rgba(255,255,255,0.95)',
            color: '#1f2937',
            borderRadius: '16px',
            padding: '16px'
          }}>
            <div style={{ fontWeight: 700 }}>Explore other cities</div>
            <div style={{ fontSize: '14px', opacity: 0.7 }}>Pick a country, then a city</div>
          </div>
        </Link>
      </section>

      <div style={{ marginTop: '28px' }}>
        <Link
          to="/singles/matches"
          style={{
            display: 'block',
            background: 'rgba(255,255,255,0.15)',
            color: 'white',
            textAlign: 'center',
            padding: '14px',
            borderRadius: '12px',
            textDecoration: 'none',
            fontWeight: 600
          }}
        >
          View Matches
        </Link>
      </div>
    </div>
  );
}
