import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, UserCheck } from 'lucide-react';
import { authService, DEMO_USERS } from '../services/authService';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();

  const handleSwitchAccount = (email: string) => {
    const user = authService.login(email);
    if (user?.role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/user');
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-search">
        <Search size={15} color="var(--text-muted)" />
        <input 
          type="text" 
          placeholder="Search by document title, SHA-256 hash, or Token ID..." 
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const val = (e.target as HTMLInputElement).value.trim();
              if (val.startsWith('SBT-')) {
                navigate(`/verify/${val}`);
              }
            }
          }}
        />
      </div>

      <div className="navbar-right">
        {/* Role Switcher Select */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg-main)', padding: '0.25rem 0.55rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <UserCheck size={14} color="var(--text-muted)" />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Account:</span>
          <select 
            style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: 600, outline: 'none', cursor: 'pointer' }}
            value={currentUser?.email || ''}
            onChange={(e) => handleSwitchAccount(e.target.value)}
          >
            {DEMO_USERS.map(u => (
              <option key={u.id} value={u.email}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-secondary btn-sm" title="Notifications">
          <Bell size={15} />
        </button>

        <button className="btn btn-secondary btn-sm" onClick={handleLogout} title="Sign Out">
          <LogOut size={15} />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
};
