import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './Profile.module.css';
import { mockProfile, updateProfile } from '../data/profile';
import type { VenueProfile } from '../data/profile';

const Profile: React.FC = () => {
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
          <Link to="/profile" className={location.pathname === '/profile' ? styles.active : ''}>Profile</Link>
        </nav>
      </header>

      <main className={styles.main}>
        <h1>Venue Profile</h1>
        <p className={styles.subtitle}>Basic information used across your marketing materials.</p>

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
            <span>Capacity</span>
            {isEditing ? (
              <input
                type="number"
                value={form.capacity ?? ''}
                onChange={(e) => setForm({ ...form, capacity: e.target.value ? Number(e.target.value) : null })}
              />
            ) : (
              <strong>{mockProfile.capacity ?? 'Not set'}</strong>
            )}
          </div>
          <div className={styles.row}>
            <span>Dog Friendly</span>
            {isEditing ? (
              <input
                type="checkbox"
                checked={form.dogFriendly}
                onChange={(e) => setForm({ ...form, dogFriendly: e.target.checked })}
              />
            ) : (
              <strong>{mockProfile.dogFriendly ? 'Yes' : 'No'}</strong>
            )}
          </div>
        </div>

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
};

export default Profile;
