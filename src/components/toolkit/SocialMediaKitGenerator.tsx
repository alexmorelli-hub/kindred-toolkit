import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import "./SocialMediaKitGenerator.css";
import { mockProfile } from '../../data/profile';
import { getPromotionById } from '../../data/promotions';

const SocialMediaKitGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const promo = searchParams.get('promo') || 'valentines';
  const selectedPromo = getPromotionById(promo);

  const [format, setFormat] = useState('instagram_post');
  const [style, setStyle] = useState('modern');
  const [theme, setTheme] = useState('gradient');
  const [selectedAsset, setSelectedAsset] = useState('heart');
  const [secondaryPromo, setSecondaryPromo] = useState('');
  const [customText, setCustomText] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState(0);

  const formats = [
    { id: 'instagram_post', label: 'Instagram Post', size: '1080 × 1080' },
    { id: 'instagram_story', label: 'Instagram Story', size: '1080 × 1920' },
    { id: 'facebook_post', label: 'Facebook Post', size: '1200 × 630' },
  ];

  const stylesList = ['modern', 'classic', 'minimal', 'bold'];
  const themes = ['gradient', 'romantic', 'elegant', 'vibrant'];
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

  const downloadCaption = () => {
    const text = `Join us for ${selectedPromo.title} at ${mockProfile.name}.
${selectedPromo.detail}
${activeSecondary ? `Plus: ${activeSecondary}` : ''}

#${selectedPromo.title.replace(/\s/g, '')} #${mockProfile.name.replace(/\s/g, '')}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mockProfile.name.replace(/\s/g, '-')}-${selectedPromo.title.replace(/\s/g, '-')}-caption.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="generatorPage">
      <header className="generatorHeader">
        <button className="backBtn" onClick={() => navigate('/toolkit')}>
          ← Back
        </button>
        <h1>Social Media Kit Generator</h1>
      </header>

      <div className="generatorContent">
        <div className="brandBadge">
          Using brand for <strong>{mockProfile.name}</strong> ({mockProfile.venueType})
        </div>

        <section className="filterSection">
          <h3>Add secondary promo (optional)</h3>
          <div className="chips">
            {quickPromos.map((p) => (
              <button
                key={p}
                className={`chip ${secondaryPromo === p && !showCustom ? 'active' : ''}`}
                onClick={() => handleChipClick(p)}
              >
                {p}
              </button>
            ))}
            <button
              className={`chip ${showCustom ? 'active' : ''}`}
              onClick={() => handleChipClick('custom')}
            >
              + Custom
            </button>
          </div>
          {showCustom && (
            <div className="customInput">
              <input
                type="text"
                placeholder="Plus: 2-for-1 cocktails all night"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                maxLength={60}
              />
              <span className="charCount">{customText.length} / 60</span>
            </div>
          )}
        </section>

        <section className="filterSection">
          <h3>1. Format</h3>
          <div className="optionGrid">
            {formats.map((f) => (
              <button
                key={f.id}
                className={`optionCard ${format === f.id ? 'active' : ''}`}
                onClick={() => setFormat(f.id)}
              >
                <div className="optionLabel">{f.label}</div>
                <div className="optionSize">{f.size}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="filterSection">
          <h3>2. Design Style</h3>
          <div className="chips">
            {stylesList.map((s) => (
              <button
                key={s}
                className={`chip ${style === s ? 'active' : ''}`}
                onClick={() => setStyle(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className="filterSection">
          <h3>3. Background Theme</h3>
          <div className="chips">
            {themes.map((t) => (
              <button
                key={t}
                className={`chip ${theme === t ? 'active' : ''}`}
                onClick={() => setTheme(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className="filterSection">
          <h3>4. Event Assets</h3>
          <div className="chips">
            {assets.map((a) => (
              <button
                key={a}
                className={`chip ${selectedAsset === a ? 'active' : ''}`}
                onClick={() => setSelectedAsset(a)}
              >
                {a.charAt(0).toUpperCase() + a.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className="previewSection">
          <h3>Live Preview</h3>
          <div className="previewBox">
            <div
              className="previewImage"
              style={{
                background: `linear-gradient(135deg, ${mockProfile.primaryColor}, ${mockProfile.secondaryColor})`,
              }}
            >
              <div className="previewPlaceholder">
                <div className="previewVenue">{mockProfile.name.toUpperCase()}</div>
                <div className="previewTitle">{selectedPromo.title}</div>
                <div className="previewDetail">{selectedPromo.detail}</div>
                {activeSecondary && <div className="previewSecondary">Plus: {activeSecondary}</div>}
                <div className="previewNote">Variation {selectedVariation + 1}</div>
              </div>
            </div>

            <div className="variationGallery">
              {variations.map((v) => (
                <button
                  key={v.id}
                  className={`variationThumb ${selectedVariation === v.id ? 'variationActive' : ''}`}
                  onClick={() => setSelectedVariation(v.id)}
                >
                  <div
                    className="variationPreview"
                    style={{
                      background: `linear-gradient(135deg, ${mockProfile.primaryColor}, ${mockProfile.secondaryColor})`,
                    }}
                  >
                    <span>{v.label}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="previewMeta">
              <p><strong>Caption:</strong> Join us for {selectedPromo.title} at {mockProfile.name}. {selectedPromo.detail}. {activeSecondary && `Plus: ${activeSecondary}`}</p>
              <p><strong>Hashtags:</strong> #{selectedPromo.title.replace(/\s/g, '')} #{mockProfile.name.replace(/\s/g, '')}</p>
            </div>
          </div>
        </section>

        <div className="actions">
          <button className="primaryBtn" onClick={downloadCaption}>Download Caption</button>
          <button className="secondaryBtn" onClick={() => alert('Image generation will be connected here')}>Generate Image</button>
          <button className="secondaryBtn">Edit in Designer</button>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaKitGenerator;
