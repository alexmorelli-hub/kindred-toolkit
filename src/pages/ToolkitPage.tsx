import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styles from './ToolkitPage.module.css';
import { initialPromotions } from '../data/promotions';
import { mockProfile } from '../data/profile';

const ToolkitPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedPromo, setSelectedPromo] = useState(initialPromotions.find(p => p.isActive)?.id || initialPromotions[0]?.id || '');

  const activePromotions = initialPromotions.filter(p => p.isActive);

  const handleGenerate = (type: string) => {
    navigate(`/toolkit/${type}?promo=${selectedPromo}`);
  };

  const handleGenerateAll = () => {
    const promoId = selectedPromo;
    const promo = initialPromotions.find(p => p.id === promoId) || initialPromotions[0];

    // Social caption
    const socialText = `Join us for ${promo.title} at ${mockProfile.name}.\n${promo.detail}\n\n#${promo.title.replace(/\s/g, '')} #${mockProfile.name.replace(/\s/g, '')}`;
    const socialBlob = new Blob([socialText], { type: 'text/plain' });
    const socialUrl = URL.createObjectURL(socialBlob);
    const socialA = document.createElement('a');
    socialA.href = socialUrl;
    socialA.download = `${mockProfile.name.replace(/\s/g, '-')}-${promo.title.replace(/\s/g, '-')}-social.txt`;
    socialA.click();
    URL.revokeObjectURL(socialUrl);

    // Print details
    const printText = `${promo.title} – ${mockProfile.name}\n${promo.detail}\n\nPrint materials ready from the Toolkit.`;
    const printBlob = new Blob([printText], { type: 'text/plain' });
    const printUrl = URL.createObjectURL(printBlob);
    const printA = document.createElement('a');
    printA.href = printUrl;
    printA.download = `${mockProfile.name.replace(/\s/g, '-')}-${promo.title.replace(/\s/g, '-')}-print.txt`;
    printA.click();
    URL.revokeObjectURL(printUrl);

    // Email copy
    const emailText = `Subject: ${promo.title} at ${mockProfile.name}\n\n${promo.detail}`;
    const emailBlob = new Blob([emailText], { type: 'text/plain' });
    const emailUrl = URL.createObjectURL(emailBlob);
    const emailA = document.createElement('a');
    emailA.href = emailUrl;
    emailA.download = `${mockProfile.name.replace(/\s/g, '-')}-${promo.title.replace(/\s/g, '-')}-email.txt`;
    emailA.click();
    URL.revokeObjectURL(emailUrl);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.venueName}>The Jazz Room</div>
        <nav className={styles.nav}>
  <Link to="/dashboard" className={location.pathname === '/dashboard' ? styles.active : ''}>Dashboard</Link>
  <Link to="/promotions" className={location.pathname === '/promotions' ? styles.active : ''}>Promotions</Link>
  <Link to="/toolkit" className={location.pathname.startsWith('/toolkit') ? styles.active : ''}>Toolkit</Link>
  <Link to="/analytics" className={location.pathname === '/analytics' ? styles.active : ''}>Analytics</Link>
  <Link to="/qr" style={{ color: location.pathname === '/qr' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>QR Tracking</Link>
  <Link to="/reviews" style={{ color: location.pathname === '/reviews' ? '#c084fc' : 'rgba(255,255,255,0.6)', textDecoration: 'none' }}>Reviews</Link>
  <Link to="/profile" className={location.pathname === '/profile' ? styles.active : ''}>Profile</Link>
</nav>
      </header>

      <main className={styles.main}>
        <h1>Partner Toolkit</h1>
        <p className={styles.subtitle}>
          Select a promotion and generate ready-to-use marketing materials.
        </p>

        <div className={styles.promoSelector}>
          <label>Select Promotion</label>
          <select
            value={selectedPromo}
            onChange={(e) => setSelectedPromo(e.target.value)}
          >
            {activePromotions.length > 0 ? (
              activePromotions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.emoji} {p.title}
                </option>
              ))
            ) : (
              <option value="">No active promotions</option>
            )}
          </select>
        </div>

        <button
          onClick={handleGenerateAll}
          style={{
            background: 'linear-gradient(90deg, #a855f7, #ec4899)',
            color: 'white',
            border: 'none',
            padding: '14px 24px',
            borderRadius: '12px',
            fontWeight: 600,
            marginBottom: '16px',
            cursor: 'pointer',
            width: '100%',
          }}
        >
          Generate All Materials
        </button>

        <div className={styles.cards}>
          <div className={`${styles.card} ${styles.print}`}>
            <div className={styles.icon}>🖨️</div>
            <div>
              <h2>Print Materials</h2>
              <p>Flyers, posters, and table tents ready to print.</p>
              <button onClick={() => handleGenerate('print')}>Generate</button>
            </div>
          </div>

          <div className={`${styles.card} ${styles.social}`}>
            <div className={styles.icon}>📱</div>
            <div>
              <h2>Social Media Kit</h2>
              <p>Square, story, and post templates with matching visuals and copy.</p>
              <button onClick={() => handleGenerate('social')}>Generate</button>
            </div>
          </div>

          <div className={`${styles.card} ${styles.email}`}>
            <div className={styles.icon}>✉️</div>
            <div>
              <h2>Email Templates</h2>
              <p>Header banners and full email layouts.</p>
              <button onClick={() => handleGenerate('email')}>Generate</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ToolkitPage;
