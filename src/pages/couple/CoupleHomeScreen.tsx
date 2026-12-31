import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CoupleHomeScreen.css';

type Tab = 'home' | 'memories' | 'planner';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const navigate = useNavigate();

  return (
    <div className="phone">
      <div className="status-bar">
        <span>9:41</span>
        <span>📶 📡 🔋</span>
      </div>

      <div className="tabs">
        <div
          className={`tab ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => setActiveTab('home')}
        >
          🏠 My Home
        </div>
        <div
          className={`tab ${activeTab === 'memories' ? 'active' : ''}`}
          onClick={() => setActiveTab('memories')}
        >
          ❤️ Couple Memories
        </div>
        <div
          className={`tab ${activeTab === 'planner' ? 'active' : ''}`}
          onClick={() => setActiveTab('planner')}
        >
          📅 Couples Date Planner
        </div>
      </div>

      <div className="content">
        {/* My Home */}
        {activeTab === 'home' && (
          <div className="section">
            {/*  what's happening now! */}
            <div
              className="card"
             onClick={() => navigate('/couple/near-me')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pin-icon">📍</div>
              <h2>What’s happening now?</h2>
              <p>Discover fun events, romantic spots, and things to do together right around you.</p>
            </div>

            {/* Plan a Date */}
            <div
              className="card"
              onClick={() => navigate('/couple/plan-date')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pin-icon" style={{ background: '#ec4899' }}>📅</div>
              <h2>Plan a Date</h2>
              <p>Explore your area and find the perfect spot for your next date night.</p>
            </div>

             {/* Roaming */}
            <div
              className="card"
              onClick={() => navigate('/couple/roaming')}
              style={{ cursor: 'pointer' }}
            >
              <div className="pin-icon" style={{ background: '#3b82f6' }}>🌐</div>
              <h2>Roaming</h2>
              <p>See the world. Discover places and experiences beyond your city.</p>
              </div>
              <p className="privacy-note">🔒 Your location is private and used only to show nearby experiences.</p>
            </div>
        )}

        {/* Couple Memories */}
        {activeTab === 'memories' && (
          <div className="section">
            <div className="memories-header">
              <h2>Memories</h2>
              <p>Photos and videos with your favorite person</p>
            </div>
            <div className="memories-grid">
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #f97316, #fb923c)' }} />
                <div className="memory-info">
                  <h4>Weekend Getaway</h4>
                  <p>Lake Tahoe · 2 photos</p>
                </div>
              </div>
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #ec4899, #f472b6)' }} />
                <div className="memory-info">
                  <h4>Anniversary Dinner</h4>
                  <p>San Francisco · 3 photos</p>
                </div>
              </div>
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }} />
                <div className="memory-info">
                  <h4>Spontaneous Road Trip</h4>
                  <p>Big Sur · 4 photos</p>
                </div>
              </div>
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' }} />
                <div className="memory-info">
                  <h4>Movie Night In</h4>
                  <p>At Home · 1 video</p>
                </div>
              </div>
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #10b981, #34d399)' }} />
                <div className="memory-info">
                  <h4>Sunrise Hike</h4>
                  <p>Marin Headlands · 2 photos</p>
                </div>
              </div>
              <div className="memory-card">
                <div className="memory-img" style={{ background: 'linear-gradient(135deg, #3b82f6, #60a5fa)' }} />
                <div className="memory-info">
                  <h4>Paris Lights</h4>
                  <p>Eiffel Tower · 5 photos</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Couples Date Planner */}
        {activeTab === 'planner' && (
          <div className="section">
            <div className="card">
              <h3>❤️ Favourites</h3>
              <p className="subtitle">Your saved favourite ideas and places.</p>
              <div className="list-item">⭐ <div><strong>Cozy Cabin Getaway</strong><br /><small>Cabin · Asheville, NC</small></div></div>
              <div className="list-item">🍷 <div><strong>Wine & Dine Night</strong><br /><small>Restaurant · Local Favorite</small></div></div>
              <div className="list-item">🚶 <div><strong>Sunset Hike</strong><br /><small>Trail · Blue Ridge Mountains</small></div></div>
              <button className="btn outline">View all favourites →</button>
            </div>

            <div className="card">
              <h3>🎁 Wishlists</h3>
              <p className="subtitle">Ideas to add, plan, and look forward to</p>
              <div className="list-item">
                📦 <div><strong>Weekend Adventures</strong><br /><small>6 ideas</small></div>
                <span className="tag adventure">Adventure</span>
              </div>
              <div className="list-item">
                ⭐ <div><strong>Romantic Evenings</strong><br /><small>5 ideas</small></div>
                <span className="tag romance">Romance</span>
              </div>
              <div className="list-item">
                🍽️ <div><strong>Foodie Experiences</strong><br /><small>4 ideas</small></div>
                <span className="tag food">Food & Drink</span>
              </div>
            </div>

            <div className="card">
              <div className="calendar-header">
                <h3>📅 Calendar Planning</h3>
                <span className="tag">This Month ▼</span>
              </div>
              <p className="subtitle">Plan dates, trips, and special moments together.</p>
              <div className="calendar">
                <div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div><div>SAT</div>
                <div>28</div><div>29</div><div>30</div><div>1</div><div>2</div><div>3</div><div>4</div>
                <div>5</div><div>6</div><div>7</div><div>8</div><div>9</div><div>10</div><div>11</div>
                <div>12</div><div>13</div><div>14</div><div>15</div><div className="today">16</div><div>17</div><div>18</div>
                <div>19</div><div>20</div><div>21</div><div>22</div><div>23</div><div>24</div><div>25</div>
                <div>26</div><div>27</div><div>28</div><div>29</div><div>30</div><div>31</div><div>1</div>
              </div>
              <button className="btn outline">📅 Add to Calendar →</button>
            </div>

            <div className="card">
              <h3>💙 Kindred + Scout</h3>
              <p className="subtitle">Handpicked suggestions just for you two.</p>
              <div className="suggestion">
                <strong>☕ Café Hopping Date</strong>
                <p>Explore local cafés and cozy corners.</p>
              </div>
              <div className="suggestion">
                <strong>⛰️ Stargazing Picnic</strong>
                <p>A quiet night under the stars.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
