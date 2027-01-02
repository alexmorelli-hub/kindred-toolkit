import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CoupleRoaming.css';

type Step = 'globe' | 'country' | 'city' | 'category' | 'venues' | 'confirmed';

interface Venue {
  id: string;
  name: string;
  category: string;
  area: string;
  description: string;
}

const FRANCE_VENUES: Venue[] = [
  { id: 'f1', name: 'Café de Flore', category: 'Be a Tourist', area: 'Saint-Germain', description: 'Classic Parisian café' },
  { id: 'f2', name: 'Louvre Museum', category: 'Be a Tourist', area: '1st Arrondissement', description: 'World-famous art museum' },
  { id: 'f3', name: 'Eiffel Tower Summit', category: 'Be a Tourist', area: 'Champ de Mars', description: 'Iconic viewpoint' },
  { id: 'f4', name: 'Le Marais Food Tour', category: 'Restaurants', area: 'Le Marais', description: 'Guided tasting walk' },
  { id: 'f5', name: 'Seine River Cruise', category: 'Be a Tourist', area: 'River Seine', description: 'Evening boat ride' },
  { id: 'f6', name: 'Montmartre Walk', category: 'Outdoors', area: 'Montmartre', description: 'Artists’ quarter stroll' },
  { id: 'f7', name: 'Wine Bar in Lyon', category: 'Bars & Nightlife', area: 'Vieux Lyon', description: 'Natural wine tasting' },
  { id: 'f8', name: 'Nice Promenade', category: 'Outdoors', area: 'Promenade des Anglais', description: 'Seaside walk' },
];

const CATEGORIES = ['Be a Tourist', 'Restaurants', 'Bars & Nightlife', 'Culture', 'Outdoors'];

export default function CoupleRoaming() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('globe');
  const [country, setCountry] = useState('France');
  const [city, setCity] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<Venue[]>([]);

  const cities = ['Paris', 'Lyon', 'Nice', 'Bordeaux'];

  const availableVenues = FRANCE_VENUES.filter(v =>
    (!category || v.category === category) &&
    (!city || v.area.toLowerCase().includes(city.toLowerCase()) || true)
  );

  const toggleVenue = (venue: Venue) => {
    if (selected.find(s => s.id === venue.id)) {
      setSelected(selected.filter(s => s.id !== venue.id));
    } else if (selected.length < 4) {
      setSelected([...selected, venue]);
    }
  };

  if (step === 'confirmed') {
    return (
      <div className="roaming-page">
        <button className="rm-back" onClick={() => navigate(-1)}>←</button>
        <div className="confirmed-header">
          <h2>Roaming Plan Ready! 🌍</h2>
          <p>{city}, {country}</p>
        </div>
        {selected.map((v, i) => (
          <div key={v.id} className="stop-card">
            <div className="stop-num">Stop {i + 1}</div>
            <h3>{v.name}</h3>
            <p>{v.area} · {v.category}</p>
            <p className="desc">{v.description}</p>
          </div>
        ))}
        <button className="btn primary" onClick={() => setStep('venues')}>Edit Plan</button>
        <button className="btn outline" onClick={() => { setSelected([]); setStep('globe'); }}>Start New Plan</button>
      </div>
    );
  }

  return (
    <div className="roaming-page">
      <button className="rm-back" onClick={() => navigate(-1)}>←</button>

      {/* Map */}
      <div className="roaming-map">
        <div className="map-label">
          {step === 'globe' ? '🌍 Pick a country' : `📍 ${city || country}`}
        </div>
        <div className="map-pins">
          {selected.map((v, i) => (
            <div key={v.id} className="pin" style={{ left: `${15 + i * 18}%`, top: `${25 + (i % 2) * 25}%` }}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <div className="roaming-nav">
        {step !== 'globe' && (
          <button onClick={() => {
            if (step === 'venues') setStep('category');
            else if (step === 'category') setStep('city');
            else if (step === 'city') setStep('country');
            else setStep('globe');
          }}>← Back</button>
        )}
        <button onClick={() => { setStep('globe'); setSelected([]); setCity(null); setCategory(null); }}>Reset</button>
      </div>

      <div className="roaming-content">
        {step === 'globe' && (
          <>
            <h2>Where do you want to roam?</h2>
            <button className="option-btn" onClick={() => setStep('country')}>France</button>
          </>
        )}

        {step === 'country' && (
          <>
            <h2>Cities in France</h2>
            <div className="option-grid">
              {cities.map(c => (
                <button key={c} className="option-btn" onClick={() => { setCity(c); setStep('city'); }}>
                  {c}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 'city' && (
          <>
            <h2>What kind of experience in {city}?</h2>
            <div className="option-grid">
              {CATEGORIES.map(cat => (
                <button key={cat} className="option-btn" onClick={() => { setCategory(cat); setStep('category'); }}>
                  {cat}
                </button>
              ))}
            </div>
          </>
        )}

        {(step === 'category' || step === 'venues') && (
          <>
            <div className="selected-bar">
              <span>{selected.length} selected</span>
              {selected.length >= 2 && (
                <button className="confirm-btn" onClick={() => setStep('confirmed')}>Save Plan</button>
              )}
            </div>

            {selected.map((v, i) => (
              <div key={v.id} className="selected-item">
                <span className="num">{i + 1}</span>
                <div>
                  <strong>{v.name}</strong>
                  <div className="small">{v.category}</div>
                </div>
                <button onClick={() => toggleVenue(v)}>×</button>
              </div>
            ))}

            <h3 style={{ marginTop: 16 }}>{category} options</h3>
            {availableVenues.map(v => (
              <div
                key={v.id}
                className={`venue-item ${selected.find(s => s.id === v.id) ? 'selected' : ''}`}
                onClick={() => toggleVenue(v)}
              >
                <strong>{v.name}</strong>
                <div className="small">{v.area} · {v.description}</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
