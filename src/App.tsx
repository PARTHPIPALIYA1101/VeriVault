import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminDocuments } from './pages/admin/AdminDocuments';
import { AdminDocumentDetail } from './pages/admin/AdminDocumentDetail';
import { AdminSBTs } from './pages/admin/AdminSBTs';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminVerifications } from './pages/admin/AdminVerifications';
import { AdminSettings } from './pages/admin/AdminSettings';
import { PublicVerify } from './pages/public/PublicVerify';
import { UserDashboard } from './pages/user/UserDashboard';
import { UserDocuments } from './pages/user/UserDocuments';
import { UserDocumentDetail } from './pages/user/UserDocumentDetail';
import { UserCredentials } from './pages/user/UserCredentials';
import { seedApplicationData } from './services/seedData';
import { authService } from './services/authService';

// Layout wrapper for authenticated dashboard routes
const DashboardLayout: React.FC = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main className="page-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Route protection component
const ProtectedRoute: React.FC<{ allowedRole?: 'ADMIN' | 'USER' }> = ({ allowedRole }) => {
  const currentUser = authService.getCurrentUser();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && currentUser.role !== allowedRole) {
    // Redirect user to their own area if role mismatch
    return <Navigate to={currentUser.role === 'ADMIN' ? '/admin' : '/user'} replace />;
  }

  return <DashboardLayout />;
};

export const App: React.FC = () => {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Seed initial demo data (documents, credentials, IndexedDB file buffers, verification history)
    seedApplicationData().then(() => {
      setInitialized(true);
    });
  }, []);

  if (!initialized) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#0b0f19', color: '#94a3b8', gap: '1.25rem' }}>
        <ShieldCheck size={48} color="#3b82f6" style={{ animation: 'pulse 1.8s ease-in-out infinite' }} />
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#e2e8f0', textAlign: 'center' }}>VeriVault</div>
          <div style={{ fontSize: '0.82rem', marginTop: '0.2rem', textAlign: 'center' }}>Initialising IndexedDB Storage Engine...</div>
        </div>
        <div className="loading-spinner" />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/verify/:tokenId" element={<PublicVerify />} />

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/documents" element={<AdminDocuments />} />
          <Route path="/admin/documents/:id" element={<AdminDocumentDetail />} />
          <Route path="/admin/sbts" element={<AdminSBTs />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/verifications" element={<AdminVerifications />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>

        {/* User Protected Routes */}
        <Route element={<ProtectedRoute allowedRole="USER" />}>
          <Route path="/user" element={<UserDashboard />} />
          <Route path="/user/documents" element={<UserDocuments />} />
          <Route path="/user/documents/:id" element={<UserDocumentDetail />} />
          <Route path="/user/credentials" element={<UserCredentials />} />
        </Route>

        {/* Fallback Redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
