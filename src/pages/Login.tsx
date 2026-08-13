import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, UserCheck } from 'lucide-react';
import { authService } from '../services/authService';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@verivault.demo');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = authService.login(email);
    if (user) {
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/user');
      }
    } else {
      setError('Invalid demo credentials. Please select one of the seeded demo accounts.');
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    const user = authService.login(demoEmail);
    if (user?.role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/user');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', padding: '1.5rem' }}>
      <div className="card" style={{ maxWidth: '420px', width: '100%', padding: '2.25rem', boxShadow: 'var(--shadow-lg)' }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <ShieldCheck size={42} color="var(--brand-accent)" style={{ margin: '0 auto 0.65rem', display: 'block' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
            VeriVault
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Legal Document eVault & Verification Portal
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@verivault.demo"
              required
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
              <span style={{ fontSize: '0.68rem', color: 'var(--brand-accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Demo Mode</span>
            </div>
            <input 
              type="password"
              className="form-control"
              value="••••••••••••"
              disabled
              style={{ marginTop: '0.35rem' }}
            />
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Password authentication disabled in prototype mode.
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem', marginTop: '0.4rem' }}>
            Sign In <ArrowRight size={15} />
          </button>
        </form>

        {/* Prototype Account Selector */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-light)' }}>
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.65rem', textAlign: 'center' }}>
            Demo Role Selector
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <button 
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'space-between' }}
              onClick={() => handleQuickLogin('admin@verivault.demo')}
            >
              <span>🔑 Admin: <strong>admin@verivault.demo</strong></span>
              <span className="badge badge-active" style={{ fontSize: '0.65rem' }}>ADMIN</span>
            </button>

            <button 
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'space-between' }}
              onClick={() => handleQuickLogin('user@verivault.demo')}
            >
              <span>👤 User: <strong>user@verivault.demo</strong></span>
              <span className="badge badge-pending" style={{ fontSize: '0.65rem' }}>USER</span>
            </button>
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Internal Prototype — Client-Side Session Mode
        </div>
      </div>
    </div>
  );
};
