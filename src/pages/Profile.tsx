import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './Profile.module.css';
import { mockProfile, updateProfile } from '../data/profile';
import type { VenueProfile } from '../data/profile';

function Profile() {
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<VenueProfile>({ ...mockProfile });

  const handleSave = () => {
    updateProfile(form);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setForm({ ...mockProfile });
    setIsEditing(false);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.venueName}>{mockProfile.name}</div>
        <nav className={styles.nav}>
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? styles.active : ''}>Dashboard</Link>
          <Link to="/promotions" className={location.pathname === '/promotions' ? styles.active : ''}>Promotions</Link>
          <Link to="/toolkit" className={location.pathname.startsWith('/toolkit') ? styles.active : ''}>Toolkit</Link>
          <Link to="/analytics" className={location.pathname === '/analytics' ? styles.active : ''}>Analytics</Link>
          <Link to="/profile" className={location.pathname === '/profile' ? styles.active : ''}>Profile</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <h1>Venue Profile</h1>
        <p className={styles.subtitle}>Complete your profile so marketing materials look great.</p>

        <div className={styles.card}>
  <h2>Basic Info</h2>
  <div className={styles.row}>
    <span>Venue Name</span>
    {isEditing ? (
      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
    ) : (
      <strong>{mockProfile.name}</strong>
    )}
  </div>
  <div className={styles.row}>
    <span>Venue Type</span>
    {isEditing ? (
      <input value={form.venueType} onChange={(e) => setForm({ ...form, venueType: e.target.value })} />
    ) : (
      <strong>{mockProfile.venueType}</strong>
    )}
  </div>
  <div className={styles.row}>
    <span>Address</span>
    {isEditing ? (
      <input
        value={(form as any).address || ''}
        onChange={(e) => setForm({ ...form, address: e.target.value } as any)}
        placeholder="123 Main St, Downtown"
      />
    ) : (
      <strong>{(mockProfile as any).address || 'Not set'}</strong>
    )}
  </div>
  <div className={styles.row}>
    <span>Capacity</span>
    {isEditing ? (
      <input type="number" value={form.capacity ?? ''} onChange={(e) => setForm({ ...form, capacity: e.target.value ? Number(e.target.value) : null })} />
    ) : (
      <strong>{mockProfile.capacity ?? 'Not set'}</strong>
    )}
  </div>
  <div className={styles.row}>
    <span>Dog Friendly</span>
    {isEditing ? (
      <input type="checkbox" checked={form.dogFriendly} onChange={(e) => setForm({ ...form, dogFriendly: e.target.checked })} />
    ) : (
      <strong>{mockProfile.dogFriendly ? 'Yes' : 'No'}</strong>
    )}
  </div>
</div>

        {/* Media */}
        <div className={styles.card}>
          <h2>Photos & Videos</h2>
          <p style={{ color: '#9ca3af', fontSize: '14px', margin: '0 0 16px' }}>Add photos and videos so your marketing materials stand out.</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '24px', textAlign: 'center', border: '2px dashed #374151', cursor: 'pointer' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📸</div>
              <div style={{ fontSize: '14px' }}>Add Photos</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>0 uploaded</div>
            </div>
            <div style={{ background: '#1f2937', borderRadius: '12px', padding: '24px', textAlign: 'center', border: '2px dashed #374151', cursor: 'pointer' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎥</div>
              <div style={{ fontSize: '14px' }}>Add Videos</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>0 uploaded</div>
            </div>
          </div>
        </div>

        {/* Brand */}
        <div className={styles.card}>
          <h2>Brand</h2>
          <div className={styles.row}>
            <span>Primary Color</span>
            {isEditing ? (
              <input type="color" value={form.primaryColor} onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: mockProfile.primaryColor }} />
                <strong>{mockProfile.primaryColor}</strong>
              </div>
            )}
          </div>
          <div className={styles.row}>
            <span>Secondary Color</span>
            {isEditing ? (
              <input type="color" value={form.secondaryColor} onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })} />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: mockProfile.secondaryColor }} />
                <strong>{mockProfile.secondaryColor}</strong>
              </div>
            )}
          </div>
          <div className={styles.row}>
            <span>Logo</span>
            <strong>{mockProfile.logoUrl ? 'Uploaded' : 'Not uploaded yet'}</strong>
          </div>
        </div>

        {/* Hours */}
        <div className={styles.card}>
          <h2>Opening Hours</h2>
          <p style={{ color: '#9ca3af', fontSize: '14px', margin: '0 0 12px' }}>Help customers know when you're open.</p>
          <div style={{ display: 'grid', gap: '8px' }}>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
              <div key={day} style={{ display: 'flex', justifyContent: 'space-between', background: '#1f2937', padding: '10px 12px', borderRadius: '8px', fontSize: '14px' }}>
                <span>{day}</span>
                <span style={{ color: '#9ca3af' }}>Closed</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
          {isEditing ? (
            <>
              <button className={styles.editBtn} onClick={handleSave}>Save</button>
              <button className={styles.editBtn} style={{ background: '#3f3f46' }} onClick={handleCancel}>Cancel</button>
            </>
          ) : (
            <button className={styles.editBtn} onClick={() => setIsEditing(true)}>Edit Profile</button>
          )}
        </div>
      </main>
    </div>
  );
}

export default Profile;
