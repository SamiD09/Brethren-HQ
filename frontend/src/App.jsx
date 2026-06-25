import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useContext, lazy, Suspense, useEffect } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import OAuthCallback from './pages/OAuthCallback';
import AccessDeniedPage from './pages/AccessDeniedPage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const BrothersPage = lazy(() => import('./pages/BrothersPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageFallback() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface-900 noise-overlay flex flex-col">
      <ScrollToTop />
      <Navbar />
      <div className="flex-1">
        {children}
      </div>
      <Footer />
      <SpeedInsights />
    </div>
  );
}

function ProfileEditRedirect() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen bg-surface-900 flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={`/profile/${user.username.toLowerCase()}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {/* Login - Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* OAuth Callback - Public (no Navbar/Footer) */}
            <Route path="/oauth/callback" element={<OAuthCallback />} />

            {/* Access Denied - Public (no Navbar/Footer) */}
            <Route path="/access-denied" element={<AccessDeniedPage />} />

            {/* Home - Public */}
            <Route path="/" element={
              <Layout>
                <HomePage />
              </Layout>
            } />

            {/* Protected Routes - SPECIFIC ROUTES BEFORE DYNAMIC ROUTES! */}

            {/* Profile Edit - redirects to own profile */}
            <Route path="/profile/edit" element={<ProfileEditRedirect />} />

            {/* View All Brothers - Public */}
            <Route path="/brothers" element={
              <Layout>
                <BrothersPage />
              </Layout>
            } />

            {/* View All Projects - Public */}
            <Route path="/projects" element={
              <Layout>
                <ProjectsPage />
              </Layout>
            } />

            {/* Project Detail - Public */}
            <Route path="/project/:projectId" element={
              <Layout>
                <ProjectDetailPage />
              </Layout>
            } />

            {/* Privacy Policy - Public */}
            <Route path="/privacy" element={
              <Layout>
                <PrivacyPage />
              </Layout>
            } />

            {/* Terms of Service - Public */}
            <Route path="/terms" element={
              <Layout>
                <TermsPage />
              </Layout>
            } />

            {/* View Single Profile - Public */}
            <Route path="/profile/:username" element={
              <Layout>
                <ProfilePage />
              </Layout>
            } />

            {/* 404 Catch-All */}
            <Route path="*" element={
              <Layout>
                <Suspense fallback={<PageFallback />}>
                  <NotFoundPage />
                </Suspense>
              </Layout>
            } />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
