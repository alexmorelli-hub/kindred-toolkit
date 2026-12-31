import { useState } from 'react';
import './SinglesNearMe.css';

interface Beacon {
  id: string;
  name: string;
  category: string;
  distance: string;
  minutes: number;
  cost: 'A' | 'B' | 'C';
  promo: string;
  color: string;
  left: string;
  top: string;
}

const BEACONS: Beacon[] = [
  { id: '1', name: 'Happy Hour at The Anchor', category: 'Bars & Pubs', distance: '0.2 mi', minutes: 4, cost: 'A', promo: '2-for-1 cocktails until 7pm', color: '#f97316', left: '25%', top: '35%' },
  { id: '2', name: 'Live Jazz Tonight', category: 'Music & Nightlife', distance: '0.4 mi', minutes: 8, cost: 'B', promo: 'No cover before 9pm', color: '#8b5cf6', left: '55%', top: '28%' },
  { id: '3', name: 'Sunset Rooftop', category: 'Outdoors', distance: '0.6 mi', minutes: 12, cost: 'B', promo: 'Free entry with drink', color: '#ec4899', left: '40%', top: '55%' },
  { id: '4', name: 'Pop-up Taco Stand', category: 'Food', distance: '0.3 mi', minutes: 6, cost: 'A', promo: '£5 tacos', color: '#10b981', left: '70%', top: '45%' },
  { id: '5', name: 'Art Gallery Opening', category: 'Culture', distance: '0.8 mi', minutes: 15, cost: 'C', promo: 'Free wine & entry', color: '#3b82f6', left: '30%', top: '65%' },
];

const CATEGORIES = ['All', 'Bars & Pubs', 'Music & Nightlife', 'Food', 'Outdoors', 'Culture'];
const COSTS = ['All', 'A', 'B', 'C'];

export default function NearMe() {
  const [category, setCategory] = useState('All');
  const [maxMinutes, setMaxMinutes] = useState(30);
  const [cost, setCost] = useState('All');

  const filtered = BEACONS
    .filter(b => category === 'All' || b.category === category)
    .filter(b => b.minutes <= maxMinutes)
    .filter(b => cost === 'All' || b.cost === cost)
    .sort((a, b) => a.minutes - b.minutes);

  return (
    <div className="near-page">
      {/* Map with pulsing beacons */}
      <div className="near-map">
        <div className="map-label">What’s happening now!</div>
        {filtered.map(b => (
          <div
            key={b.id}
            className="beacon"
            style={{ left: b.left, top: b.top, background: b.color }}
          >
            <div className="beacon-pulse" style={{ borderColor: b.color }} />
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="filter-row">
          <label>Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="filter-row">
          <label>Distance</label>
          <select value={maxMinutes} onChange={e => setMaxMinutes(Number(e.target.value))}>
            <option value={10}>Within 10 min</option>
            <option value={20}>Within 20 min</option>
            <option value={30}>Within 30 min</option>
          </select>
        </div>
        <div className="filter-row">
          <label>Cost</label>
          <select value={cost} onChange={e => setCost(e.target.value)}>
            {COSTS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Beacon list – closest first */}
      <div className="beacon-list">
        <h3>Right now near you</h3>
        {filtered.length === 0 && <p className="empty">Nothing matching your filters right now.</p>}
        {filtered.map(b => (
          <div key={b.id} className="beacon-card">
            <div className="beacon-dot" style={{ background: b.color }} />
            <div className="beacon-info">
              <strong>{b.name}</strong>
              <div className="meta">{b.category} · {b.distance} · {b.minutes} min walk</div>
              <div className="promo">{b.promo}</div>
            </div>
            <div className="cost-badge">{b.cost}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
