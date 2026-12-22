import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Promotions.css'

const categories = [
  'Restaurants & Dining',
  'Bars & Pubs',
  'Activity Venues',
  'Dog-Friendly Venues',
  'Sober Dating Experiences',
  'Creative & Culture',
]
const filters = ['All Promotions', 'Easy Setup (FREE)', 'Props Needed', 'Advanced']

type Promotion = {
  id: string
  title: string
  detail: string
  emoji: string
  filter: string
  isFavourite: boolean
  isActive: boolean
}

const initialData: Record<string, Promotion[]> = {
  'Restaurants & Dining': [
    { id: '1', emoji: '🎂', title: 'Birthday Special', detail: 'Your choice - customize offer • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '2', emoji: '💕', title: 'Anniversary Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '3', emoji: '☕', title: 'Early Bird Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '4', emoji: '🎡', title: 'Prize Wheel', detail: '£15-25 total for wheel setup • Easy', filter: 'Props Needed', isFavourite: false, isActive: false },
    { id: '5', emoji: '🥗', title: 'Promote your Allergen and Dietary Information', detail: 'FREE (document and showcase existing menu) • Medium', filter: 'Advanced', isFavourite: false, isActive: false },
  ],
  'Bars & Pubs': [
    { id: '6', emoji: '🍹', title: 'Happy Hour (For All)', detail: '2-for-1 drinks during happy hour', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '7', emoji: '✨', title: 'Happy Hour - Extra', detail: 'Extra discount for app users', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '8', emoji: '🧠', title: 'Quiz Night', detail: 'Weekly quiz', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '9', emoji: '🎵', title: 'Hijack the DJ', detail: 'FREE (Spotify Premium £9.99/mo) • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '10', emoji: '🎡', title: 'Prize Wheel', detail: '£15-25 total for wheel setup • Easy', filter: 'Props Needed', isFavourite: false, isActive: false },
    { id: '11', emoji: '🎭', title: 'Photo Booth Props', detail: '£40-60 one-time • Very Easy', filter: 'Props Needed', isFavourite: false, isActive: false },
    { id: '12', emoji: '🎮', title: 'Date Night Games', detail: '£40-70 one-time • Easy', filter: 'Props Needed', isFavourite: false, isActive: false },
    { id: '13', emoji: '📈', title: 'Drinks Stock Market', detail: '£50-150 depending on crashes allowed • Advanced', filter: 'Advanced', isFavourite: false, isActive: false },
    { id: '14', emoji: '🎵', title: 'Live Music', detail: 'Varies - depends on talent booked (£100-£500+) • Advanced', filter: 'Advanced', isFavourite: false, isActive: false },
    { id: '15', emoji: '❤️', title: 'Couple Spots - Romantic Corners', detail: 'FREE (showcase existing features) • Very Easy', filter: 'Advanced', isFavourite: false, isActive: false },
  ],
  'Activity Venues': [
    { id: '16', emoji: '⛵', title: 'Couples Boat Trip Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '17', emoji: '🎵', title: 'Live Music Tonight', detail: 'FREE - no cover charge • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '18', emoji: '🛴', title: 'Couples Segway Tour Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '19', emoji: '🚲', title: 'Couples Tandem Bike Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '20', emoji: '🛶', title: 'Couples Kayaking Discount', detail: 'Your choice - customize discount % • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  ],
  'Dog-Friendly Venues': [
    { id: '21', emoji: '☕', title: 'Puppuccino on the House', detail: '£0.20 per dog • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '22', emoji: '🍺', title: 'Yappy Hour', detail: '£3-4 per couple • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '23', emoji: '🐶', title: 'Breed-Specific Meetups', detail: 'FREE to organize • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '24', emoji: '👑', title: 'Best Dressed Dog Contest', detail: '£3-5 in prizes • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '25', emoji: '❤️', title: 'Dog Park Speed Dating', detail: 'FREE • Medium', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  ],
  'Sober Dating Experiences': [
    { id: '26', emoji: '🌅', title: 'Sunrise Club', detail: '£2-3 per couple • Very Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '27', emoji: '☕', title: 'Coffee Cupping Experience', detail: '£4-6 per couple • Medium', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '28', emoji: '💪', title: 'Couples Gym Trial Day', detail: 'FREE (loss leader) • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '29', emoji: '🍹', title: 'Mocktail Making Competition', detail: '£3-5 per couple • Easy', filter: 'Props Needed', isFavourite: false, isActive: false },
  ],
  'Creative & Culture': [
    { id: '30', emoji: '🖼️', title: 'Gallery First Look', detail: '£2-4 per couple • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '31', emoji: '💃', title: 'Dance Battle', detail: '£3-5 per couple • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '32', emoji: '🎭', title: 'Couples Improv Night', detail: '£2-4 per couple • Medium', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
    { id: '33', emoji: '📷', title: 'Photo Scavenger Hunt', detail: '£3-5 per couple • Easy', filter: 'Easy Setup (FREE)', isFavourite: false, isActive: false },
  ],
}

export default function Promotions() {
  const location = useLocation()
  const [view, setView] = useState<'selector' | 'favourites' | 'evergreen'>('selector')
  const [category, setCategory] = useState('Restaurants & Dining')
  const [filter, setFilter] = useState('All Promotions')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [favFilter, setFavFilter] = useState('All Favourites')
  const [showCustom, setShowCustom] = useState(false)
  const [data, setData] = useState(initialData)
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null)

  const currentList = data[category]?.filter((p) => filter === 'All Promotions' || p.filter === filter) || []
  const favourites = Object.values(data).flat().filter((p) => p.isFavourite)

  const toggleFavourite = (id: string) => {
    setData((prev) => {
      const next = { ...prev }
      for (const cat in next) {
        next[cat] = next[cat].map((p) => (p.id === id ? { ...p, isFavourite: !p.isFavourite } : p))
      }
      return next
    })
  }

  const toggleActive = (id: string) => {
    setData((prev) => {
      const next = { ...prev }
      for (const cat in next) {
        next[cat] = next[cat].map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p))
      }
      return next
    })
  }

  const getCardClass = (promo: Promotion) => {
    if (promo.filter === 'Easy Setup (FREE)') return 'promoCard easy'
    if (promo.filter === 'Props Needed') return 'promoCard props'
    return 'promoCard advanced'
  }

  return (
    <div className="promotionsPage">
      <header className="header">
        <div className="venueName">The Jazz Room</div>
        <nav className="nav">
          <Link to="/dashboard" className={location.pathname === '/dashboard' ? 'active' : ''}>Dashboard</Link>
          <Link to="/promotions" className={location.pathname === '/promotions' ? 'active' : ''}>Promotions</Link>
          <Link to="/toolkit" className={location.pathname.startsWith('/toolkit') ? 'active' : ''}>Toolkit</Link>
          <Link to="/profile" className={location.pathname === '/profile' ? 'active' : ''}>Profile</Link>
        </nav>
      </header>

      <div className="content">
        <div className="pageTitle">
          <h1>🎁 Promotions Hub</h1>
          <p>Launch instant deals or schedule seasonal campaigns</p>
        </div>

        <div className="topCards">
          <div onClick={() => setView('favourites')} className={`topCard ${view === 'favourites' ? 'activeFavourites' : ''}`}>
            <div style={{ fontSize: '24px' }}>⭐</div>
            <h3>Quick Action Favourites</h3>
            <p>Your favorited promotions ({favourites.length})</p>
          </div>
          <div onClick={() => setView('selector')} className={`topCard ${view === 'selector' ? 'activeSelector' : ''}`}>
            <div style={{ fontSize: '24px' }}>🎁</div>
            <h3>Promotions Selector</h3>
            <p>Simple discounts with QR codes</p>
          </div>
          <div onClick={() => setView('evergreen')} className={`topCard ${view === 'evergreen' ? 'activeEvergreen' : ''}`}>
            <div style={{ fontSize: '24px' }}>📅</div>
            <h3>Evergreen Campaigns</h3>
            <p>Schedule seasonal events</p>
          </div>
        </div>

        {view === 'favourites' && (
          <div>
            <div className="sectionBanner favouritesBanner">
              <h3>⭐ Quick Action Favourites</h3>
              <p>Launch your favorited promotions instantly.</p>
            </div>
            <div className="filterRow">
              {['All Favourites', 'Easy Setup (FREE)', 'Props Needed', 'Advanced'].map((f) => (
                <button key={f} onClick={() => setFavFilter(f)} className={`filterBtn ${favFilter === f ? 'active' : ''}`}>{f}</button>
              ))}
            </div>
            <div className="promoList">
              {favourites.filter((p) => favFilter === 'All Favourites' || p.filter === favFilter).map((promo) => (
                <div key={promo.id} className="promoCard favourite">
                  <div className="promoHeader">
                    <div className="promoInfo">
                      <span className="promoEmoji">{promo.emoji}</span>
                      <div>
                        <p className="promoTitle">{promo.title}</p>
                        <p className="promoDetail">{promo.detail}</p>
                      </div>
                    </div>
                    <div className="promoActions">
                      <button onClick={() => toggleFavourite(promo.id)} className="actionBtn starBtn active">⭐</button>
                      <button onClick={() => toggleActive(promo.id)} className={`actionBtn activateBtn ${promo.isActive ? 'active' : ''}`}>{promo.isActive ? '✓ Active' : 'Activate'}</button>
                      <button onClick={() => setExpanded(expanded === promo.id ? null : promo.id)} className="actionBtn">{expanded === promo.id ? '▲' : '▼'}</button>
                    </div>
                  </div>
                  {expanded === promo.id && (
                    <div className="expandedSection">
                      <div className="infoBox blue"><strong>PROMOTION DESCRIPTION</strong><p>{promo.detail}</p></div>
                      <div className="infoBox green"><strong>WHAT YOU DO</strong><p>Scan customers QR Code to unlock the offer</p></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'selector' && (
          <div>
            <div className="sectionBanner selectorBanner">
              <h2>✨ Create Your Own Promotion</h2>
              <p>Build a completely custom promotion tailored to your specific needs.</p>
              <button onClick={() => setShowCustom(!showCustom)} style={{ background: '#f97316', border: 'none', color: 'white', padding: '10px 16px', borderRadius: '8px', fontWeight: 600, marginTop: '12px' }}>
                🚀 {showCustom ? 'Hide Custom Promotion' : 'Start Building Custom Promotion'}
              </button>

              {showCustom && (
                <div className="customForm">
                  <h3 style={{ margin: '0 0 12px', color: '#fed7aa' }}>Create Your Own Promotion</h3>
                  <div style={{ marginBottom: '12px' }}>
                    <label>Promotion Name *</label>
                    <input type="text" placeholder="e.g. Thursday Night Cocktail Special" />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label>Description *</label>
                    <textarea placeholder="Describe what customers get and why they'll love it..." />
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label>Discount Percentage</label>
                    <input type="range" min="0" max="50" defaultValue="15" style={{ width: '100%' }} />
                    <span style={{ color: '#fed7aa' }}>15%</span>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label>Active Days</label>
                    <div className="chipGroup">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                        <button key={day} className="smallChip" style={{ background: '#f97316', border: 'none' }}>{day}</button>
                      ))}
                    </div>
                  </div>
                  <button style={{ background: '#f97316', border: 'none', color: 'white', padding: '10px 16px', borderRadius: '8px', fontWeight: 600 }}>Save Custom Promotion</button>
                </div>
              )}
            </div>

            <h3 style={{ marginBottom: '12px' }}>Choose Your Venue Category</h3>
            <div className="filterRow">
              {categories.map((cat) => (
                <button key={cat} onClick={() => setCategory(cat)} className={`filterBtn ${category === cat ? 'active' : ''}`} style={category === cat ? { background: '#f97316' } : {}}>{cat}</button>
              ))}
            </div>

            <div className="filterRow">
              {filters.map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`filterBtn ${filter === f ? 'active' : ''}`}>{f}</button>
              ))}
            </div>

            <h3 style={{ marginBottom: '12px' }}>Available Promotions</h3>
            <div className="promoList">
              {currentList.map((promo) => (
                <div
                  key={promo.id}
                  onClick={() => setExpanded(expanded === promo.id ? null : promo.id)}
                  className={getCardClass(promo)}
                >
                  <div className="promoHeader">
                    <div className="promoInfo">
                      <span className="promoEmoji">{promo.emoji}</span>
                      <div>
                        <p className="promoTitle">{promo.title}</p>
                        <p className="promoDetail">{promo.detail}</p>
                      </div>
                    </div>
                    <div className="promoActions">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavourite(promo.id);
                        }}
                        className={`actionBtn starBtn ${promo.isFavourite ? 'active' : ''}`}
                      >
                        ⭐
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActive(promo.id);
                        }}
                        className={`actionBtn activateBtn ${promo.isActive ? 'active' : ''}`}
                      >
                        {promo.isActive ? '✓ Active' : 'Activate'}
                      </button>
                      <div className="triangle">
                        {expanded === promo.id ? '▲' : '▼'}
                      </div>
                    </div>
                  </div>

                  {expanded === promo.id && (
                    <div className="expandedSection">
                      <div className="infoBox blue">
                        <strong>PROMOTION DESCRIPTION</strong>
                        <p>{promo.detail}</p>
                      </div>
                      <div className="infoBox green">
                        <strong>WHAT YOU NEED TO DO</strong>
                        <p>Activate the promotion and scan customer QR codes to unlock the offer.</p>
                      </div>
                      <div className="infoBox blue">
                        <strong>SCHEDULE & TIMING</strong>
                        <div style={{ marginTop: '10px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '13px' }}>Launch Duration</p>
                          <div className="chipGroup">
                            {['1hr', '2hr', '3hr', '4hr', '24hr'].map((time) => (
                              <button key={time} onClick={(e) => e.stopPropagation()} className="smallChip">{time}</button>
                            ))}
                          </div>
                        </div>
                        <div style={{ marginTop: '14px' }}>
                          <p style={{ margin: '0 0 6px', fontSize: '13px' }}>Active Days</p>
                          <div className="chipGroup">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                              <button key={day} onClick={(e) => e.stopPropagation()} className="smallChip">{day}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="infoBox purple">
                        <strong>DISCOUNT</strong>
                        <div style={{ marginTop: '10px' }}>
                          <label style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>Discount Percentage</label>
                          <input type="range" min="0" max="50" defaultValue="15" onClick={(e) => e.stopPropagation()} style={{ width: '100%' }} />
                          <span style={{ fontSize: '13px', color: '#ddd6fe' }}>15%</span>
                        </div>
                        <div style={{ marginTop: '12px' }}>
                          <label style={{ fontSize: '13px', display: 'block', marginBottom: '6px' }}>Or Custom Offer</label>
                          <input
                            type="text"
                            placeholder="e.g. Free dessert with any main"
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              width: '100%',
                              padding: '8px',
                              borderRadius: '6px',
                              border: '1px solid #7c3aed',
                              background: '#1e1b4b',
                              color: 'white',
                              fontSize: '14px',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'evergreen' && (
  <div>
    <div className="sectionBanner evergreenBanner">
      <h2>📅 Evergreen Campaigns</h2>
      <p>Schedule promotions for major holidays and seasonal events. Activate early to maximize reach.</p>
    </div>

    <div className="promoList">
      {[
        { emoji: '🏖️', title: 'Bank Holidays', dateRange: 'Various dates throughout the year', days: '3 days', promotions: ['Happy Hour (For All)', 'Live Music Tonight'] },
        { emoji: '👨', title: "Father's Day", dateRange: 'Jun 15, 2026', days: '25 days', promotions: ['Birthday Special', 'Date Night Special'] },
        { emoji: '🌈', title: 'Pride', dateRange: 'Jun 28, 2026', days: '1 month', promotions: ['Happy Hour - Extra', 'Live Music'] },
        { emoji: '🎃', title: 'Halloween', dateRange: 'Oct 31, 2026', days: '5 months', promotions: ['Best Dressed Dog Contest', 'Photo Booth Props'] },
        { emoji: '🔥', title: 'Bonfire Night', dateRange: 'Nov 5, 2026', days: '5 months', promotions: ['Happy Hour (For All)', 'Quiz Night'] },
        { emoji: '🦃', title: 'Thanksgiving', dateRange: 'Nov 27, 2026', days: '6 months', promotions: ['Anniversary Discount', 'Early Bird Discount'] },
      ].map((event) => (
        <div
          key={event.title}
          className="eventCard"
          onClick={() => setExpandedEvent(expandedEvent === event.title ? null : event.title)}
          style={{ cursor: 'pointer' }}
        >
          <div className="promoHeader">
            <div className="promoInfo">
              <span className="promoEmoji">{event.emoji}</span>
              <div>
                <h3 style={{ margin: 0 }}>{event.title}</h3>
                <p className="promoDetail">{event.dateRange}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="eventBadge">{event.days}</span>
              {/* Triangle is visual only */}
              <div className="triangle">
                {expandedEvent === event.title ? '▲' : '▼'}
              </div>
            </div>
          </div>

          {expandedEvent === event.title && (
            <div className="expandedSection">
              <div style={{ marginBottom: '12px' }}>
                <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#c4b5fd' }}>Suggested Promotions</p>
                <div className="chipGroup">
                  {event.promotions.map((promo) => (
                    <span key={promo} className="smallChip">{promo}</span>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ margin: '0 0 8px', fontSize: '13px', color: '#c4b5fd' }}>Marketing Templates</p>
                <div className="chipGroup">
                  <button className="templateBtn" onClick={(e) => e.stopPropagation()}>📸 Instagram Story</button>
                  <button className="templateBtn" onClick={(e) => e.stopPropagation()}>📄 Poster</button>
                  <button className="templateBtn" onClick={(e) => e.stopPropagation()}>✉️ Email Template</button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
)}
      </div>
    </div>
  )
}
