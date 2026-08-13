import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Award, 
  Users, 
  History, 
  Settings,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import { authService } from '../services/authService';

export const Sidebar: React.FC = () => {
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'ADMIN';

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <div className="sidebar-header">
        <ShieldCheck size={22} color="var(--brand-accent)" />
        <div className="brand-logo">VeriVault</div>
      </div>

      <nav className="sidebar-nav">
        {isAdmin ? (
          <>
            <div className="sidebar-section-label">Overview</div>
            <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} />
              Dashboard
            </NavLink>

            <div className="sidebar-section-label">Vault</div>
            <NavLink to="/admin/documents" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <FileText size={16} />
              Documents
            </NavLink>

            <NavLink to="/admin/sbts" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Award size={16} />
              Credentials
            </NavLink>

            <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Users size={16} />
              Users
            </NavLink>

            <div className="sidebar-section-label">Security</div>
            <NavLink to="/admin/verifications" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <History size={16} />
              Verification Audit
            </NavLink>

            <div className="sidebar-section-label">System</div>
            <NavLink to="/admin/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Settings size={16} />
              Settings
            </NavLink>
          </>
        ) : (
          <>
            <div className="sidebar-section-label">My Vault</div>
            <NavLink to="/user" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={16} />
              Overview
            </NavLink>

            <NavLink to="/user/documents" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <FileText size={16} />
              My Documents
            </NavLink>

            <NavLink to="/user/credentials" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <Award size={16} />
              My Credentials
            </NavLink>
          </>
        )}
      </nav>

      {/* Account Context Footer */}
      <div style={{ padding: '0.85rem 1.25rem', borderTop: '1px solid var(--border-light)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.15rem' }}>
          <UserCheck size={14} color="var(--brand-accent)" />
          <span>{currentUser?.name}</span>
        </div>
        <div>Role: <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{currentUser?.role}</span></div>
      </div>
    </aside>
  );
};
