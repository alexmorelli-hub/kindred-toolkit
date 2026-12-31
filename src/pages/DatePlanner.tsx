import React from 'react';
import { useDatePlanStore } from '../store/datePlanStore';

const CATEGORIES = [
  { id: 'restaurants', name: 'Restaurants & Dining', icon: '🍽️' },
  { id: 'bars', name: 'Bars & Pubs', icon: '🍺' },
  { id: 'activities', name: 'Activity Venues', icon: '🎯' },
  { id: 'dog', name: 'Dog-Friendly', icon: '🐕' },
];

const SAMPLE_VENUES: Record<string, { id: string; name: string; category: string }[]> = {
  restaurants: [
    { id: 'dishoom', name: 'Dishoom Covent Garden', category: 'Dining' },
    { id: 'sketch', name: 'Sketch', category: 'Dining' },
  ],
  bars: [
    { id: 'happenstance', name: 'The Happenstance', category: 'Music & Nightlife' },
    { id: 'tenbells', name: 'The Ten Bells', category: 'Bars' },
  ],
  activities: [
    { id: 'boom', name: 'Boom Battle Bar', category: 'Entertainment' },
  ],
  dog: [
    { id: 'park', name: 'Victoria Park', category: 'Dog-Friendly' },
  ],
};

export default function DatePlanner() {
  const { selectedVenues, activeCategory, setCategory, addVenue, removeVenue } = useDatePlanStore();

  const venuesToShow = activeCategory ? SAMPLE_VENUES[activeCategory] || [] : [];

  return (
    <div style={{ padding: '16px', fontFamily: 'system-ui', background: '#f9fafb', minHeight: '100vh' }}>
      <h1 style={{ marginTop: 0 }}>Plan Your Date</h1>
      <p style={{ color: '#6b7280', marginTop: 0 }}>Choose categories and add venues</p>

      {/* Selected venues */}
      <div style={{ marginBottom: '24px' }}>
        <h3>Your stops ({selectedVenues.length})</h3>
        {selectedVenues.length === 0 && (
          <p style={{ color: '#6b7280' }}>No venues yet. Pick a category below.</p>
        )}
        {selectedVenues.map((v) => (
          <div
            key={v.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px 12px',
              background: 'white',
              borderRadius: '10px',
              marginBottom: '8px',
              borderLeft: `4px solid ${v.color || '#6366f1'}`,
            }}
          >
            <span>
              <strong>{v.order}.</strong> {v.name}
            </span>
            <button
              onClick={() => removeVenue(v.id)}
              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Categories */}
      <h3>Choose a category</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            style={{
              padding: '16px',
              background: activeCategory === cat.id ? '#6366f1' : 'white',
              color: activeCategory === cat.id ? 'white' : '#111827',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div style={{ fontSize: '28px' }}>{cat.icon}</div>
            <div style={{ fontWeight: 600, marginTop: '6px' }}>{cat.name}</div>
          </button>
        ))}
      </div>

      {/* Venues for the selected category */}
      {activeCategory && (
        <div>
          <h3>Available venues</h3>
          {venuesToShow.length === 0 && <p>No sample venues for this category yet.</p>}
          {venuesToShow.map((venue) => (
            <button
              key={venue.id}
              onClick={() => addVenue(venue)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '14px',
                marginBottom: '8px',
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                cursor: 'pointer',
              }}
            >
              {venue.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
