import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CoupleNearMe.css";

type Category = {
  id: string;
  label: string;
  icon: string;
  color: string;
};

type Venue = {
  id: number;
  name: string;
  x: number;
  y: number;
  category: string;
  walkMinutes: number;
};

const CATEGORIES: Category[] = [
  { id: "restaurants", label: "Restaurants\n& Dining", icon: "🍴", color: "#8B5CF6" },
  { id: "bars", label: "Bars &\nPubs", icon: "🍻", color: "#3B82F6" },
  { id: "activity", label: "Activity\nVenues", icon: "🏃", color: "#22C55E" },
  { id: "dog", label: "Dog-\nFriendly", icon: "🐶", color: "#EC4899" },
  { id: "music", label: "Music &\nNightlife", icon: "🎵", color: "#F97316" },
  { id: "culture", label: "Creative &\nCulture", icon: "🎨", color: "#14B8A6" },
];

const VENUES: Venue[] = [
  { id: 1, name: "Dishoom", x: 62, y: 26, category: "restaurants", walkMinutes: 5 },
  { id: 2, name: "The Ivy", x: 71, y: 41, category: "restaurants", walkMinutes: 8 },
  { id: 3, name: "Sketch", x: 56, y: 47, category: "bars", walkMinutes: 6 },
];

export default function CoupleNearMe() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("restaurants");
  const [selectedVenueId, setSelectedVenueId] = useState(1);

  const visibleVenues = VENUES.filter((v) => v.category === selectedCategory);
  const selectedVenue = VENUES.find((v) => v.id === selectedVenueId) || visibleVenues[0];

  return (
    <div className="whn-phone">
      <div className="whn-status-bar">
        <span>9:41</span>
        <div className="whn-status-icons">
          <span>📶</span>
          <span>📡</span>
          <span>🔋</span>
        </div>
      </div>

      <button className="whn-back" onClick={() => navigate(-1)}>
        ←
      </button>

      <div className="whn-map">
        <div className="whn-map-bg" />
        <div className="whn-big-ben">Big Ben</div>

        <div className="whn-user-pin">
          <div className="whn-user-halo" />
          <div className="whn-user-dot" />
        </div>

        {selectedVenue && (
          <svg className="whn-walk-line" viewBox="0 0 390 600" preserveAspectRatio="none">
            <path
              d={`M 195 230 Q 220 190 ${(selectedVenue.x / 100) * 390} ${(selectedVenue.y / 100) * 600}`}
              stroke="#c9a227"
              strokeWidth="2.5"
              strokeDasharray="5 7"
              fill="none"
            />
          </svg>
        )}

        {visibleVenues.map((venue) => (
          <button
            key={venue.id}
            className={`whn-pin ${selectedVenue?.id === venue.id ? "selected" : ""}`}
            style={{ left: `${venue.x}%`, top: `${venue.y}%` }}
            onClick={() => setSelectedVenueId(venue.id)}
          >
            <div className="whn-pin-circle">👑</div>
            {selectedVenue?.id === venue.id && (
              <div className="whn-walk-label">🚶 {venue.walkMinutes} min walk</div>
            )}
          </button>
        ))}
      </div>

      <div className="whn-bottom">
        <div className="whn-cost">
          <span className="whn-crown">👑</span>
          <span>B £28-55</span>
          <span className="whn-chevron">▼</span>
        </div>

        <div className="whn-promo">
          <button className="whn-arrow left">‹</button>
          <div className="whn-promo-card">
            <img
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=240&h=200&fit=crop"
              alt="Dishoom"
            />
            <div className="whn-promo-text">
              <div className="whn-promo-label">👑 KINDRED PROMOTIONS</div>
              <h3>
                Roll for Rewards at<br />
                Dishoom – Up to <span>50% OFF</span>
              </h3>
              <p>Enjoy exclusive discounts when you spin and unlock rewards at top London venues.</p>
            </div>
          </div>
          <button className="whn-arrow right">›</button>
        </div>

        <div className="whn-categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`whn-cat ${selectedCategory === cat.id ? "active" : ""}`}
              onClick={() => {
                setSelectedCategory(cat.id);
                const first = VENUES.find((v) => v.category === cat.id);
                if (first) setSelectedVenueId(first.id);
              }}
            >
              <div className="whn-cat-icon" style={{ background: cat.color }}>
                {cat.icon}
              </div>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
