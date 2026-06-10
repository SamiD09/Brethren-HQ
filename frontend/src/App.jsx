import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthProvider, AuthContext } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import ProfilePage from './pages/ProfilePage';
import BrothersPage from './pages/BrothersPage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function ProtectedRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen bg-surface-900 flex items-center justify-center text-white">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-surface-900 noise-overlay flex flex-col">
      <Navbar />
      <div className="flex-1">
        {children}
      </div>
      <Footer />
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
        <Routes>
          {/* Login - Public */}
          <Route path="/login" element={<LoginPage />} />
          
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

          {/* View Single Profile - Public */}
          <Route path="/profile/:username" element={
            <Layout>
              <ProfilePage />
            </Layout>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}