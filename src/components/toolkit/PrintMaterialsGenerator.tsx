import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import styles from "./PrintMaterialsGenerator.module.css";
import { mockProfile } from '../../data/profile';
import { getPromotionById } from '../../data/promotions';

const PrintMaterialsGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const promo = searchParams.get('promo') || 'valentines';
  const selectedPromo = getPromotionById(promo);

  const [format, setFormat] = useState('poster');
  const [style, setStyle] = useState('modern');
  const [theme, setTheme] = useState('gradient');
  const [selectedAsset, setSelectedAsset] = useState('heart');
  const [secondaryPromo, setSecondaryPromo] = useState('');
  const [customText, setCustomText] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState(0);

  const formats = [
    { id: 'poster', label: 'Poster', size: 'A4 & A3' },
    { id: 'flyer', label: 'Flyer', size: 'A5 & DL' },
    { id: 'table_tent', label: 'Table Tent', size: '4×6 & 5×7' },
  ];

  const stylesList = ['modern', 'classic', 'minimal', 'bold'];
  const themes = ['gradient', 'romantic', 'elegant', 'vibrant', 'cool', 'warm'];
  const assets = ['heart', 'rose', 'cupid', 'kiss', 'couple', 'chocolate'];
  const quickPromos = ['2-for-1 Cocktails', 'Quiz Night', 'Happy Hour'];

  const variations = [
    { id: 0, label: 'Variation 1' },
    { id: 1, label: 'Variation 2' },
    { id: 2, label: 'Variation 3' },
    { id: 3, label: 'Variation 4' },
  ];

  const handleChipClick = (text: string) => {
    if (text === 'custom') {
      setShowCustom(true);
      setSecondaryPromo('');
    } else {
      setSecondaryPromo(text);
      setCustomText('');
      setShowCustom(false);
    }
  };

  const activeSecondary = showCustom ? customText : secondaryPromo;

  const downloadDetails = () => {
    const text = `${selectedPromo.title} – ${mockProfile.name}
${selectedPromo.detail}
Format: ${formats.find(f => f.id === format)?.label}
${activeSecondary ? `Plus: ${activeSecondary}` : ''}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mockProfile.name.replace(/\s/g, '-')}-${selectedPromo.title.replace(/\s/g, '-')}-print.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.generatorPage}>
      <header className={styles.generatorHeader}>
        <button className={styles.backBtn} onClick={() => navigate('/toolkit')}>
          ← Back
        </button>
        <h1>Print Materials Generator</h1>
      </header>

      <div className={styles.generatorContent}>
        <div className={styles.brandBadge}>
          Using brand for <strong>{mockProfile.name}</strong> ({mockProfile.venueType})
        </div>

        <section className={styles.filterSection}>
          <h3>Add secondary promo (optional)</h3>
          <div className={styles.chips}>
            {quickPromos.map((p) => (
              <button
                key={p}
                className={`${styles.chip} ${secondaryPromo === p && !showCustom ? styles.active : ''}`}
                onClick={() => handleChipClick(p)}
              >
                {p}
              </button>
            ))}
            <button
              className={`${styles.chip} ${showCustom ? styles.active : ''}`}
              onClick={() => handleChipClick('custom')}
            >
              + Custom
            </button>
          </div>
          {showCustom && (
            <div className={styles.customInput}>
              <input
                type="text"
                placeholder="Plus: 2-for-1 cocktails all night"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                maxLength={60}
              />
              <span className={styles.charCount}>{customText.length} / 60</span>
            </div>
          )}
        </section>

        <section className={styles.filterSection}>
          <h3>1. Select Print Formats</h3>
          <div className={styles.optionGrid}>
            {formats.map((f) => (
              <button
                key={f.id}
                className={`${styles.optionCard} ${format === f.id ? styles.active : ''}`}
                onClick={() => setFormat(f.id)}
              >
                <div className={styles.optionLabel}>{f.label}</div>
                <div className={styles.optionSize}>{f.size}</div>
              </button>
            ))}
          </div>
        </section>

        <section className={styles.filterSection}>
          <h3>2. Choose Design Style</h3>
          <div className={styles.chips}>
            {stylesList.map((s) => (
              <button
                key={s}
                className={`${styles.chip} ${style === s ? styles.active : ''}`}
                onClick={() => setStyle(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.filterSection}>
          <h3>3. Background Theme</h3>
          <div className={styles.chips}>
            {themes.map((t) => (
              <button
                key={t}
                className={`${styles.chip} ${theme === t ? styles.active : ''}`}
                onClick={() => setTheme(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.filterSection}>
          <h3>4. Event Assets</h3>
          <div className={styles.chips}>
            {assets.map((a) => (
              <button
                key={a}
                className={`${styles.chip} ${selectedAsset === a ? styles.active : ''}`}
                onClick={() => setSelectedAsset(a)}
              >
                {a.charAt(0).toUpperCase() + a.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className={styles.previewSection}>
          <h3>Design Preview</h3>
          <div className={styles.previewBox}>
            <div
              className={styles.previewImage}
              style={{
                background: `linear-gradient(135deg, ${mockProfile.primaryColor}, ${mockProfile.secondaryColor})`,
              }}
            >
              <div className={styles.previewPlaceholder}>
                <div className={styles.previewVenue}>{mockProfile.name.toUpperCase()}</div>
                <div className={styles.previewTitle}>{selectedPromo.title}</div>
                <div className={styles.previewDetail}>{selectedPromo.detail}</div>
                {activeSecondary && <div className={styles.previewSecondary}>Plus: {activeSecondary}</div>}
                <div className={styles.previewNote}>Variation {selectedVariation + 1}</div>
              </div>
            </div>

            <div className={styles.variationGallery}>
              {variations.map((v) => (
                <button
                  key={v.id}
                  className={`${styles.variationThumb} ${selectedVariation === v.id ? styles.variationActive : ''}`}
                  onClick={() => setSelectedVariation(v.id)}
                >
                  <div
                    className={styles.variationPreview}
                    style={{
                      background: `linear-gradient(135deg, ${mockProfile.primaryColor}, ${mockProfile.secondaryColor})`,
                    }}
                  >
                    <span>{v.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className={styles.previewMeta}>
              <p><strong>Format:</strong> {formats.find(f => f.id === format)?.label}</p>
              <p><strong>Style:</strong> {style} • <strong>Theme:</strong> {theme}</p>
            </div>
          </div>
        </section>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={downloadDetails}>Download Details</button>
          <button className={styles.secondaryBtn}>Download High-Res (coming soon)</button>
          <button className={styles.secondaryBtn}>Edit in Designer</button>
        </div>
      </div>
    </div>
  );
};

export default PrintMaterialsGenerator;
