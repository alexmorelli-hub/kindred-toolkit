import React from 'react';
import { Link } from 'react-router-dom';

const visited = [
  { name: 'Dishoom', type: 'Restaurant • Covent Garden', date: 'Visited: 2026-05-28', emoji: '🍜', reviewed: true },
  { name: 'Sketch', type: 'Restaurant • Mayfair', date: 'Visited: 2026-05-15', emoji: '🎨', reviewed: false },
  { name: 'Hawksmoor', type: 'Restaurant • Shoreditch', date: 'Visited: 2026-05-20', emoji: '🥩', reviewed: false },
];

const favourites = [
  { name: 'Rooftop Cinema', type: 'Entertainment', rating: '★★★★★', address: '123 High St', note: 'Amazing sunset views and great cocktails', emoji: '🎬' },
  { name: 'Beach Cove', type: 'Outdoor', rating: '★★★★☆', address: 'Coastal path', note: 'Perfect for a sunset walk', emoji: '🏖️' },
];

export default function FavouriteSpots() {
  return (
    <div style={{ background: '#f3f4f6', minHeight: '100vh', fontFamily: 'system-ui' }}>
      <div style={{ background: 'white', borderRadius: '16px', margin: '16px', padding: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h1 style={{ margin: 0, fontSize: '20px' }}>📍 Favourite Spots</h1>
          <Link to="/couple/planner" style={{ textDecoration: 'none', color: '#6b7280', fontSize: '20px' }}>✕</Link>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <button style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}>+ Add New Location</button>
          <button style={{ background: '#ec4899', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '8px', fontSize: '13px' }}>Share Favourites List</button>
          <select style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
            <option>All Types</option>
            <option>Restaurants</option>
            <option>Activities</option>
          </select>
        </div>

        <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>Sort by Rating ▼</div>

        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>✅ Venues Visited</div>
          <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '12px' }}>Verified by QR code check-in • Add to favourites or leave a review</div>
          {visited.map((v) => (
            <div key={v.name} style={{ background: '#fafafa', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <div style={{ fontSize: '28px' }}>{v.emoji}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{v.name}</div>
                  <div style={{ fontSize: '13px', color: '#6b7280' }}>{v.type}</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>{v.date}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ flex: 1, background: '#ec4899', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontSize: '13px' }}>❤️ Add to Favourites</button>
                {v.reviewed ? (
                  <button style={{ flex: 1, background: '#d1fae5', color: '#065f46', border: 'none', padding: '8px', borderRadius: '8px', fontSize: '13px' }}>✓ Reviewed</button>
                ) : (
                  <button style={{ flex: 1, background: '#7c3aed', color: 'white', border: 'none', padding: '8px', borderRadius: '8px', fontSize: '13px' }}>⭐ Write Review</button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div>
          <div style={{ fontWeight: 600, marginBottom: '12px' }}>❤️ Favourite Spots</div>
          {favourites.map((f) => (
            <div key={f.name} style={{ background: '#fafafa', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '12px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                <div style={{ fontSize: '28px' }}>{f.emoji}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{f.name}</div>
                  <div style={{ fontSize: '13px', color: '#6b7280' }}>{f.type} {f.rating}</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af' }}>📍 {f.address}</div>
                  <div style={{ fontSize: '13px', marginTop: '4px' }}>{f.note}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', fontSize: '12px' }}>
                <button style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', padding: '4px 8px', borderRadius: '6px' }}>✏️ Edit</button>
                <button style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', padding: '4px 8px', borderRadius: '6px' }}>🗑️ Delete</button>
                <button style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', padding: '4px 8px', borderRadius: '6px' }}>📤 Share</button>
                <button style={{ background: '#f3f4f6', border: '1px solid #e5e7eb', padding: '4px 8px', borderRadius: '6px' }}>⭐ Review</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
