import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const areas = [
  { id: 'north', title: 'North London', sub: 'Camden, Islington, Hampstead', color: '#3b82f6', icon: '↑' },
  { id: 'south', title: 'South London', sub: 'Brixton, Clapham, Greenwich', color: '#22c55e', icon: '↓' },
  { id: 'east', title: 'East London', sub: 'Shoreditch, Hackney, Stratford', color: '#f97316', icon: '→' },
  { id: 'west', title: 'West London', sub: 'Notting Hill, Chelsea, Kensington', color: '#a855f7', icon: '←' },
];

export default function CoupleExplore() {
  const [showFilter, setShowFilter] = useState(false);

  return (
    <div style={{ background: '#f9fafb', minHeight: '100vh', color: '#111827', fontFamily: 'system-ui' }}>
      {/* Map placeholder */}
      <div style={{ height: '220px', background: 'linear-gradient(180deg, #dbeafe, #bfdbfe)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ fontSize: '14px', color: '#1e40af', fontWeight: 600 }}>London Map</div>
        <button style={{ position: 'absolute', top: 12, left: 12, background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '6px 10px', fontSize: '12px' }}>
          Open in Maps
        </button>
      </div>

      <div style={{ padding: '16px', paddingBottom: '80px' }}>
        <h1 style={{ margin: '0 0 4px', fontSize: '22px' }}>Where would you like to explore?</h1>
        <p style={{ margin: '0 0 16px', color: '#6b7280', fontSize: '14px' }}>Search for places or choose a zone</p>

        <input
          placeholder="Search for restaurants, bars, activities..."
          style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e5e7eb', marginBottom: '16px', fontSize: '14px' }}
        />

        {/* Distance Filter */}
        <div style={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
          <div onClick={() => setShowFilter(!showFilter)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
            <div>
              <div style={{ fontWeight: 600 }}>📍 Distance Filter</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Click to set radius & travel mode</div>
            </div>
            <span>{showFilter ? '▲' : '▼'}</span>
          </div>
          {showFilter && (
            <div style={{ marginTop: '12px' }}>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>SEARCH RADIUS</div>
              <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '12px' }}>
                <option>Within 10 minutes</option>
                <option>Within 20 minutes</option>
                <option>Within 30 minutes</option>
              </select>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>TRAVEL MODE</div>
              <select style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '12px' }}>
                <option>🚶 Walking</option>
                <option>🚌 Public Transport</option>
                <option>🚗 Driving</option>
              </select>
              <button style={{ width: '100%', background: '#16a34a', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 600 }}>
                ✓ Activate Filter
              </button>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '12px', marginBottom: '12px' }}>OR BROWSE BY AREA</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
          {areas.map((a) => (
            <div key={a.id} style={{ background: 'white', border: `2px solid ${a.color}`, borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
              <div style={{ background: a.color, color: 'white', width: 32, height: 32, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px', fontWeight: 700 }}>{a.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>{a.title}</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>{a.sub}</div>
            </div>
          ))}
        </div>

        <button style={{ width: '100%', background: '#8b5cf6', color: 'white', border: 'none', padding: '14px', borderRadius: '12px', fontWeight: 600 }}>
          ✈️ Roaming Mode<br /><span style={{ fontSize: '12px', fontWeight: 400 }}>Find places abroad</span>
        </button>
      </div>

      {/* Bottom nav */}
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
