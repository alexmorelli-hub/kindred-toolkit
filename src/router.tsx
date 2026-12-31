import { createBrowserRouter } from 'react-router-dom'

// Existing pages
import Dashboard from './pages/Dashboard/Dashboard'
import Promotions from './pages/Promotions/Promotions'
import ToolkitPage from './pages/ToolkitPage'
import SocialMediaKitGenerator from './components/toolkit/SocialMediaKitGenerator'
import PrintMaterialsGenerator from './components/toolkit/PrintMaterialsGenerator'
import EmailTemplateGenerator from './components/toolkit/EmailTemplateGenerator'
import Profile from './pages/Profile'
import Analytics from './pages/Analytics/Analytics'
import ReportPreview from './pages/Analytics/ReportPreview'
import Reviews from './pages/Reviews'
import QRTracking from './pages/QRTracking'

// Couple pages
import CoupleMemories from './pages/couple/CoupleMemories'
import CouplePlanner from './pages/couple/CouplePlanner'
import CoupleExplore from './pages/couple/CoupleExplore'
import FavouriteSpots from './pages/couple/FavouriteSpots'
import CoupleRoaming from './pages/couple/CoupleRoaming'
import DatePlanner from './pages/DatePlanner'
import CoupleHomeScreen from './pages/couple/CoupleHomeScreen'
import CoupleNearMe from './pages/couple/CoupleNearMe'
import CouplePlanDate from './pages/couple/CouplePlanDate'

// Onboarding
import Splash from './pages/onboarding/Splash'
import ModeChoice from './pages/onboarding/ModeChoice'
import InvitePartner from './pages/onboarding/InvitePartner'

// Homes
import SinglesHome from './pages/singles/Home'

// Shared
import Planner from './pages/Planner'

// Singles
import SinglesProfile from './pages/singles/Profile'
import SinglesMatches from './pages/singles/Matches'
import SinglesBlindDate from './pages/singles/BlindDate'
import SinglesNearMe from './pages/singles/SinglesNearMe'

export const router = createBrowserRouter([
  // Onboarding
  { path: '/welcome', element: <Splash /> },
  { path: '/onboarding', element: <ModeChoice /> },
  { path: '/onboarding/invite', element: <InvitePartner /> },

  // Homes
  { path: '/', element: <SinglesHome /> },
  { path: '/singles', element: <SinglesHome /> },
  { path: '/couple', element: <CoupleHomeScreen /> },

  // Shared features
  { path: '/planner', element: <Planner /> },
  { path: '/roaming', element: <CoupleRoaming /> },

  // Singles
  { path: '/singles/profile', element: <SinglesProfile /> },
  { path: '/singles/matches', element: <SinglesMatches /> },
  { path: '/singles/blind-date', element: <SinglesBlindDate /> },
  { path: '/near-me', element: <SinglesNearMe /> },

  // Couples
  { path: '/couple/memories', element: <CoupleMemories /> },
  { path: '/couple/planner', element: <CouplePlanner /> },
  { path: '/couple/explore', element: <CoupleExplore /> },
  { path: '/couple/favourites', element: <FavouriteSpots /> },
  { path: '/couple/roaming', element: <CoupleRoaming /> },
  { path: '/couple/date-planner', element: <DatePlanner /> },
  { path: '/couple/plan-date', element: <CouplePlanDate /> },
  { path: '/couple/near-me', element: <CoupleNearMe /> },

  // Other existing routes
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/promotions', element: <Promotions /> },
  { path: '/toolkit', element: <ToolkitPage /> },
  { path: '/toolkit/social', element: <SocialMediaKitGenerator /> },
  { path: '/toolkit/print', element: <PrintMaterialsGenerator /> },
  { path: '/toolkit/email', element: <EmailTemplateGenerator /> },
  { path: '/profile', element: <Profile /> },
  { path: '/analytics', element: <Analytics /> },
  { path: '/analytics/report', element: <ReportPreview /> },
  { path: '/reviews', element: <Reviews /> },
  { path: '/qr', element: <QRTracking /> },
])
