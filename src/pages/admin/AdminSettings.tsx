import React, { useState } from 'react';
import { RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { seedApplicationData } from '../../services/seedData';

export const AdminSettings: React.FC = () => {
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const handleConfirmReset = async () => {
    setIsResetting(true);
    setShowConfirmModal(false);
    try {
      await seedApplicationData(true);
      setResetSuccess(true);
      setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure system parameters and prototype state management.</p>
        </div>
      </div>

      {resetSuccess && (
        <div className="alert alert-info">
          <CheckCircle2 size={16} />
          <div>Demo state restored to initial seeded state. Reloading system...</div>
        </div>
      )}

      {/* Network Configuration */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.6rem' }}>
          Network Configuration & Architecture
        </h3>

        <div className="detail-grid" style={{ marginBottom: '1.25rem' }}>
          <div className="detail-item">
            <span className="detail-label">Network Name</span>
            <span className="detail-value font-mono">VeriVault Security Test Network</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Smart Contract Address</span>
            <span className="detail-value font-mono" style={{ fontSize: '0.82rem' }}>0x71C849B2e901aF92bd12C118A4E2019bVVAULT</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Authority Issuer Name</span>
            <span className="detail-value">VeriVault Authority</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Organization</span>
            <span className="detail-value">VeriVault Legal Systems</span>
          </div>
        </div>

        <div style={{ padding: '0.75rem 1rem', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-light)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <strong>Service Architecture Note:</strong> UI components interact via <code>CredentialService</code> backed by <code>MockBlockchainService</code>. Future migration to a real Ethereum/Polygon smart contract service requires zero changes to UI components.
        </div>
      </div>

      {/* Prototype Reset Card */}
      <div className="card" style={{ border: '1px solid var(--status-revoked-border)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--status-revoked-text)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <AlertTriangle size={16} /> Reset Demo State
        </h3>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Reset all documents, credentials, verification audit logs, and clear modified IndexedDB file payloads back to the initial seeded state.
        </p>

        <button 
          className="btn btn-danger btn-sm" 
          onClick={() => setShowConfirmModal(true)}
          disabled={isResetting}
        >
          <RotateCcw size={14} />
          {isResetting ? 'Restoring State...' : 'Reset Demo Data'}
        </button>
      </div>

      {/* Confirm Reset Modal */}
      {showConfirmModal && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="modal-content" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--status-revoked-text)' }}>Confirm Demo Reset</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Are you sure you want to reset all prototype demo data? This will restore original documents, credentials, clear tampered file bytes, and re-seed IndexedDB storage.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={() => setShowConfirmModal(false)}>
                Cancel
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleConfirmReset}>
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
