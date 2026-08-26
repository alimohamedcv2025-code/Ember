import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/auth/LoginPage'
import SignupPage from '@/pages/auth/SignupPage'
import NotFoundPage from '@/pages/NotFoundPage'
import { useAuth } from '@/context/AuthContext'

const AppShell = lazy(() => import('@/components/layout/AppShell'))
const OverviewPage = lazy(() => import('@/pages/app/OverviewPage'))
const IncidentsPage = lazy(() => import('@/pages/app/IncidentsPage'))
const IncidentDetailPage = lazy(() => import('@/pages/app/IncidentDetailPage'))
const ServicesPage = lazy(() => import('@/pages/app/ServicesPage'))
const AnalyticsPage = lazy(() => import('@/pages/app/AnalyticsPage'))
const OnCallPage = lazy(() => import('@/pages/app/OnCallPage'))
const SettingsLayout = lazy(() => import('@/pages/app/settings/SettingsLayout'))
const ProfileSettings = lazy(() => import('@/pages/app/settings/ProfileSettings'))
const AccountSettings = lazy(() => import('@/pages/app/settings/AccountSettings'))
const NotificationSettings = lazy(() => import('@/pages/app/settings/NotificationSettings'))
const AppearanceSettings = lazy(() => import('@/pages/app/settings/AppearanceSettings'))
const SecuritySettings = lazy(() => import('@/pages/app/settings/SecuritySettings'))
const IntegrationsSettings = lazy(() => import('@/pages/app/settings/IntegrationsSettings'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

function RedirectIfAuthed() {
  const { user } = useAuth()
  if (user) return <Navigate to="/app" replace />
  return <Outlet />
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<RedirectIfAuthed />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route
            path="/app"
            element={
              <Suspense fallback={<div className="min-h-dvh bg-bg" />}>
                <AppShell />
              </Suspense>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="incidents" element={<IncidentsPage />} />
            <Route path="incidents/:id" element={<IncidentDetailPage />} />
            <Route path="services" element={<ServicesPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="on-call" element={<OnCallPage />} />
            <Route path="settings" element={<SettingsLayout />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<ProfileSettings />} />
              <Route path="account" element={<AccountSettings />} />
              <Route path="notifications" element={<NotificationSettings />} />
              <Route path="appearance" element={<AppearanceSettings />} />
              <Route path="security" element={<SecuritySettings />} />
              <Route path="integrations" element={<IntegrationsSettings />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route
          path="*"
          element={
            <Suspense fallback={null}>
              <NotFoundPage />
            </Suspense>
          }
        />
      </Routes>
    </>
  )
}
