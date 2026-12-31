import React from 'react';
import { Link } from 'react-router-dom';
import { useDatePlanStore } from '../../store/datePlanStore';

export default function CouplePlanner() {
  const { selectedVenues } = useDatePlanStore();

  return (
    <div style={{ background: 'linear-gradient(180deg, #6366f1, #8b5cf6)', minHeight: '100vh', color: 'white', fontFamily: 'system-ui', paddingBottom: '70px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-around', padding: '16px 0 8px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <Link to="/couple" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>🏠</div>
          <div style={{ fontSize: '12px' }}>My Home</div>
        </Link>
        <Link to="/couple/memories" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>💕</div>
          <div style={{ fontSize: '12px' }}>Couple Memories</div>
        </Link>
        <Link to="/couple/planner" style={{ textAlign: 'center', color: 'white', textDecoration: 'none' }}>
          <div style={{ fontSize: '20px' }}>❤️</div>
          <div style={{ fontSize: '12px', fontWeight: 700 }}>Couples Date Planner</div>
        </Link>
      </div>

      <div style={{ padding: '16px' }}>
        <h1 style={{ margin: '0 0 4px' }}>Plan Your Next Date</h1>
        <p style={{ margin: '0 0 16px', opacity: 0.9, fontSize: '14px' }}>Scout will help you find the perfect date ideas</p>

        {/* Test button — remove later if you want */}
        <button
          onClick={() => {
            useDatePlanStore.getState().addVenue({
              id: 'test-1',
              name: 'The Happenstance',
              category: 'Music',
            });
          }}
          style={{
            marginBottom: '16px',
            padding: '12px 20px',
            background: '#facc15',
            color: 'black',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Test Add Venue
        </button>

        <div style={{ background: 'white', color: '#1f2937', borderRadius: '16px', padding: '16px', textAlign: 'center', marginBottom: '16px' }}>
          <div style={{ background: '#8b5cf6', color: 'white', display: 'inline-block', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', marginBottom: '12px' }}>💬 Chat & Share</div>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#c4b5fd', margin: '0 auto 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>👤</div>
          <div style={{ fontWeight: 700, fontSize: '18px' }}>Maya</div>
          <div style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 12px' }}>Share photos, ideas & venue suggestions</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <div style={{ border: '2px solid #f472b6', borderRadius: '10px', padding: '10px', fontSize: '12px' }}>📷<br/>Share Photo</div>
            <div style={{ border: '2px solid #60a5fa', borderRadius: '10px', padding: '10px', fontSize: '12px' }}>💌<br/>Send Message</div>
            <div style={{ border: '2px solid #34d399', borderRadius: '10px', padding: '10px', fontSize: '12px' }}>💡<br/>Suggest Venue</div>
          </div>
        </div>

        <Link to="/couple/favourites" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ background: 'white', color: '#1f2937', borderRadius: '12px', padding: '12px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: '#ec4899', color: 'white', width: 36, height: 36, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>❤️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>Favourite Spots & Best Bits</div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>View your memories & favorite locations</div>
            </div>
            <span>→</span>
          </div>
        </Link>

        <div style={{ background: 'white', color: '#1f2937', borderRadius: '12px', padding: '12px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#16a34a', color: 'white', width: 36, height: 36, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📅</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>View Calendar</div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>See all your upcoming dates & events</div>
          </div>
          <span>→</span>
        </div>

        <div style={{ background: 'white', color: '#1f2937', borderRadius: '12px', padding: '12px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: '#f59e0b', color: 'white', width: 36, height: 36, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⭐</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>Your Wishlist</div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>Places & experiences you want to try</div>
          </div>
          <span>→</span>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '12px', marginTop: '8px' }}>
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>📌 Upcoming Dates</div>
          {selectedVenues.length > 0 ? (
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '8px', padding: '10px' }}>
              <div style={{ fontWeight: 600 }}>
                🍽️ {selectedVenues[0].name}{selectedVenues.length > 1 ? ` +${selectedVenues.length - 1}` : ''}
              </div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>
                {selectedVenues.length} venue{selectedVenues.length !== 1 ? 's' : ''} planned
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '13px', opacity: 0.8, padding: '8px 0' }}>
              No dates planned yet.
            </div>
          )}
        </div>
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', display: 'flex', justifyContent: 'space-around', padding: '10px 0', borderTop: '1px solid #e5e7eb' }}>
        <Link to="/couple" style={{ textAlign: 'center', textDecoration: 'none', color: '#6b7280' }}>
          <div>🏠</div><div style={{ fontSize: '11px' }}>Home</div>
        </Link>
        <Link to="/couple/planner" style={{ textAlign: 'center', textDecoration: 'none', color: '#6366f1' }}>
          <div>📋</div><div style={{ fontSize: '11px' }}>Plan</div>
        </Link>
      </div>
    </div>
  );
}
