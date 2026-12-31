import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CouplePlanDate.css';


type LocationMode = 'nearMe' | 'nearYou' | 'halfway' | 'lucky';
type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening' | 'Night';
type TravelMode = 'Walking' | 'Transit' | 'Driving';

interface Venue {
  id: string;
  name: string;
  category: string;
  area: string;
  distance: string;
  rating: number;
  price: string;
  open: string;
  image?: string;
}

const VENUES: Venue[] = [
  { id: '1', name: 'The Happenstance', category: 'Music & Nightlife', area: 'St Paul’s', distance: '0.4 miles', rating: 4.4, price: '££', open: 'Open 12:00 - 23:00' },
  { id: '2', name: 'Sager + Wilde', category: 'Music & Nightlife', area: 'Hackney Road', distance: '0.4 miles', rating: 4.6, price: '££', open: 'Open 17:00 - 23:00' },
  { id: '3', name: 'The Mayflower', category: 'Music & Nightlife', area: 'Rotherhithe', distance: '0.4 miles', rating: 4.5, price: '££', open: 'Open 12:00 - 23:00' },
  { id: '4', name: 'Dishoom Covent Garden', category: 'Dining', area: 'Covent Garden', distance: '0.6 miles', rating: 4.7, price: '£££', open: 'Open 8:00 - 23:00' },
  { id: '5', name: 'Sketch', category: 'Dining', area: 'Mayfair', distance: '0.9 miles', rating: 4.5, price: '£££', open: 'Open 12:00 - 23:00' },
  { id: '6', name: 'Boom Battle Bar Shoreditch', category: 'Entertainment', area: 'Shoreditch', distance: '0.5 miles', rating: 4.4, price: '££', open: 'Open 17:00 - 23:00' },
  { id: '7', name: 'The Anchor Bankside', category: 'Bars & Pubs', area: 'Bankside', distance: '0.3 miles', rating: 4.4, price: '££', open: 'Open 11:00 - 23:00' },
];

const CATEGORIES = [
  { id: 'dining', label: 'Restaurants & Dining', open: 2 },
  { id: 'bars', label: 'Bars & Pubs', open: 4 },
  { id: 'activity', label: 'Activity Venues', open: 3 },
  { id: 'dog', label: 'Dog-Friendly', open: 1 },
  { id: 'nightlife', label: 'Music & Nightlife', open: 6 },
  { id: 'culture', label: 'Creative & Culture', open: 2 },
];

export default function PlanDate() {
  const navigate = useNavigate();
  const [locationMode, setLocationMode] = useState<LocationMode>('nearMe');
  const [date, setDate] = useState('2026-12-29');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('Evening');
  const [distance, setDistance] = useState('Within 10 min');
  const [travelMode, setTravelMode] = useState<TravelMode>('Walking');
  const [selectedVenues, setSelectedVenues] = useState<Venue[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const addVenue = (venue: Venue) => {
    if (selectedVenues.find(v => v.id === venue.id)) return;
    if (selectedVenues.length >= 4) return;
    setSelectedVenues([...selectedVenues, venue]);
    setActiveCategory(null);
  };

  const removeVenue = (id: string) => {
    setSelectedVenues(selectedVenues.filter(v => v.id !== id));
  };

  const filteredVenues = activeCategory
    ? VENUES.filter(v => v.category.toLowerCase().includes(activeCategory.toLowerCase()) ||
        (activeCategory === 'nightlife' && v.category.includes('Nightlife')) ||
        (activeCategory === 'dining' && v.category === 'Dining') ||
        (activeCategory === 'bars' && v.category.includes('Bars')))
    : [];

  if (confirmed) {
    return (
      <div className="plan-page">
        <button className="pd-back" onClick={() => navigate(-1)}>←</button>
        <div className="plan-ready">
          <div className="plan-ready-header">
            <h2>Date Plan Ready! 🎉</h2>
            <p>Tuesday 29 December · {timeOfDay.toLowerCase()}</p>
          </div>
          {selectedVenues.map((venue, i) => (
            <div key={venue.id} className="stop-card">
              <div className="stop-number">Stop {i + 1}</div>
              <h3>{venue.name}</h3>
              <p className="stop-area">{venue.area}</p>
              <div className="stop-details">
                <div>Best Time<br /><strong>{timeOfDay}</strong></div>
                <div>Duration<br /><strong>2 hours</strong></div>
                <div>Dress Code<br /><strong>Smart casual</strong></div>
                <div>Price<br /><strong>{venue.price}</strong></div>
              </div>
              <div className="discount-box">10% OFF – Date Night Special</div>
              {i < selectedVenues.length - 1 && (
                <div className="walk-time">↓ {8 + i} min walk</div>
              )}
            </div>
          ))}
          <button className="btn primary" onClick={() => setConfirmed(false)}>Edit Plan</button>
        </div>
      </div>
    );
  }

  return (
    <div className="plan-page">
      <button className="pd-back" onClick={() => navigate(-1)}>←</button>

      {/* Map placeholder */}
      <div className="map-placeholder">
        <div className="map-label">{locationMode === 'nearMe' ? 'Near me' : locationMode === 'nearYou' ? 'Near you' : locationMode === 'halfway' ? 'Meet halfway' : 'Feeling lucky'}</div>
        <div className="map-pins">
          {selectedVenues.map((v, i) => (
            <div key={v.id} className="map-pin" style={{ left: `${20 + i * 15}%`, top: `${30 + (i % 2) * 20}%` }}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Location mode selector */}
      <div className="location-modes">
        {(['nearMe', 'nearYou', 'halfway', 'lucky'] as LocationMode[]).map(mode => (
          <button
            key={mode}
            className={`mode-btn ${locationMode === mode ? 'active' : ''}`}
            onClick={() => setLocationMode(mode)}
          >
            {mode === 'nearMe' && 'Near me'}
            {mode === 'nearYou' && 'Near you'}
            {mode === 'halfway' && 'Meet halfway'}
            {mode === 'lucky' && 'Feeling lucky'}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="filters">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <select value={timeOfDay} onChange={e => setTimeOfDay(e.target.value as TimeOfDay)}>
          <option>Morning</option>
          <option>Afternoon</option>
          <option>Evening</option>
          <option>Night</option>
        </select>
        <select value={distance} onChange={e => setDistance(e.target.value)}>
          <option>Within 10 min</option>
          <option>Within 20 min</option>
          <option>Within 30 min</option>
        </select>
        <select value={travelMode} onChange={e => setTravelMode(e.target.value as TravelMode)}>
          <option>Walking</option>
          <option>Transit</option>
          <option>Driving</option>
        </select>
      </div>

      <button className="reset-btn" onClick={() => setSelectedVenues([])}>Reset Date Plan</button>

      {/* Selected venues */}
      <div className="selected-header">
        <span>{selectedVenues.length} venue{selectedVenues.length !== 1 ? 's' : ''} selected</span>
        <span className="add-more">
          {selectedVenues.length < 4 ? `(Add ${4 - selectedVenues.length} more)` : ''}
        </span>
        {selectedVenues.length >= 2 && (
          <button className="confirm-btn" onClick={() => setConfirmed(true)}>Confirm Plan</button>
        )}
      </div>

      {selectedVenues.map((venue, i) => (
        <div key={venue.id} className="selected-venue">
          <span className="venue-num">{i + 1}</span>
          <div>
            <strong>{venue.name}</strong>
            <div className="venue-cat">{venue.category}</div>
          </div>
          <button className="remove-btn" onClick={() => removeVenue(venue.id)}>×</button>
        </div>
      ))}

      {/* Typical spend */}
      <div className="spend-section">
        <h4>Typical spend</h4>
        <div className="spend-options">
          <div className="spend-card">A<br />£8-28</div>
          <div className="spend-card">B<br />£28-55</div>
          <div className="spend-card active">C<br />£55-90</div>
          <div className="spend-card">🔑 Keys</div>
        </div>
      </div>

      {/* Categories or venue list */}
      {!activeCategory ? (
        <div className="categories">
          <h4>What activities are you looking for?</h4>
          <p>Choose the vibe for your date</p>
          <div className="category-grid">
            {CATEGORIES.map(cat => (
              <button key={cat.id} className="category-btn" onClick={() => setActiveCategory(cat.id)}>
                <span className="open-badge">{cat.open} open</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="venue-list">
          <div className="list-header">
            <h4>{CATEGORIES.find(c => c.id === activeCategory)?.label} venues</h4>
            <button onClick={() => setActiveCategory(null)}>← Back</button>
          </div>
          {filteredVenues.map(venue => (
            <div key={venue.id} className="venue-item" onClick={() => addVenue(venue)}>
              <div className="venue-img" />
              <div>
                <strong>{venue.name}</strong>
                <div>{venue.area}</div>
                <div className="venue-meta">★ {venue.rating} · {venue.distance} · {venue.open}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
