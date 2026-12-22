import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import "./EmailTemplateGenerator.css";
import { mockProfile } from '../../data/profile';
import { getPromotionById } from '../../data/promotions';

const EmailTemplateGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const promo = searchParams.get('promo') || 'valentines';
  const selectedPromo = getPromotionById(promo);

  const [emailType, setEmailType] = useState('header');
  const [style, setStyle] = useState('modern');
  const [theme, setTheme] = useState('gradient');
  const [secondaryPromo, setSecondaryPromo] = useState('');
  const [customText, setCustomText] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState(0);

  const emailTypes = [
    { id: 'header', label: 'Header Banner' },
    { id: 'full', label: 'Full Email' },
    { id: 'newsletter', label: 'Newsletter' },
  ];

  const stylesList = ['modern', 'classic', 'minimal', 'bold'];
  const themes = ['gradient', 'romantic', 'elegant', 'vibrant'];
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

  const downloadCopy = () => {
    const text = `Subject: ${selectedPromo.title} at ${mockProfile.name}

Preview text: ${selectedPromo.detail}

${activeSecondary ? `Plus: ${activeSecondary}` : ''}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mockProfile.name.replace(/\s/g, '-')}-${selectedPromo.title.replace(/\s/g, '-')}-email.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="generatorPage">
      <header className="generatorHeader">
        <button className="backBtn" onClick={() => navigate('/toolkit')}>
          ← Back
        </button>
        <h1>Email Template Generator</h1>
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
          <h3>1. Email Type</h3>
          <div className="optionGrid">
            {emailTypes.map((t) => (
              <button
                key={t.id}
                className={`optionCard ${emailType === t.id ? 'active' : ''}`}
                onClick={() => setEmailType(t.id)}
              >
                {t.label}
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
              <p><strong>Subject:</strong> {selectedPromo.title} at {mockProfile.name}</p>
              <p><strong>Preview text:</strong> {selectedPromo.detail}</p>
            </div>
          </div>
        </section>

        <div className="actions">
          <button className="primaryBtn" onClick={downloadCopy}>Download Copy</button>
          <button className="secondaryBtn">Download HTML (coming soon)</button>
          <button className="secondaryBtn">Edit in Designer</button>
        </div>
      </div>
    </div>
  );
};

export default EmailTemplateGenerator;
