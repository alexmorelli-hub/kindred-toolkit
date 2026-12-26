import { createBrowserRouter } from 'react-router-dom'
import Dashboard from './pages/Dashboard/Dashboard'
import Promotions from './pages/Promotions/Promotions'
import ToolkitPage from './pages/ToolkitPage'
import SocialMediaKitGenerator from './components/toolkit/SocialMediaKitGenerator'
import PrintMaterialsGenerator from './components/toolkit/PrintMaterialsGenerator'
import EmailTemplateGenerator from './components/toolkit/EmailTemplateGenerator'
import Profile from './pages/Profile'
import Analytics from './pages/Analytics/Analytics'
import ReportPreview from './pages/Analytics/ReportPreview';
import Reviews from './pages/Reviews';
import QRTracking from './pages/QRTracking';

export const router = createBrowserRouter([
  { path: '/', element: <div>Home</div> },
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
