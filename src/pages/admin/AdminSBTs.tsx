import React, { useEffect, useState } from 'react';
import { Award, XCircle, Eye, AlertTriangle, ShieldCheck } from 'lucide-react';
import { SoulboundToken } from '../../types';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { Badge } from '../../components/Badge';
import { NFTCardModal } from '../../components/NFTCardModal';

export const AdminSBTs: React.FC = () => {
  const [credentials, setCredentials] = useState<SoulboundToken[]>([]);
  const [selectedNFT, setSelectedNFT] = useState<SoulboundToken | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<SoulboundToken | null>(null);
  const [revokeReason, setRevokeReason] = useState('Document superseded by newer version deed.');
  const [isRevoking, setIsRevoking] = useState(false);

  const loadData = () => {
    credentialService.getAllCredentials().then(c => setCredentials(c));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConfirmRevoke = async () => {
    if (!revokeTarget || !revokeReason) return;
    setIsRevoking(true);
    try {
      const currentUser = authService.getCurrentUser();
      const revokedBy = currentUser ? `${currentUser.name} (${currentUser.role})` : 'VeriVault Admin';

      await credentialService.revokeCredential(revokeTarget.tokenId, revokeReason, revokedBy);
      setRevokeTarget(null);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Credentials</h1>
          <p className="page-subtitle">Inspect registered digital security credentials, certificates, and revocations.</p>
        </div>
      </div>

      <div className="table-container">
        <table className="vv-table">
          <thead>
            <tr>
              <th>Credential ID</th>
              <th>Document Title</th>
              <th>Type</th>
              <th>Issuer</th>
              <th>Issued Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {credentials.map(cred => (
              <tr key={cred.tokenId}>
                <td className="font-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {cred.tokenId}
                </td>
                <td style={{ fontWeight: 600 }}>
                  {cred.documentTitle}
                </td>
                <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {cred.documentType}
                </td>
                <td style={{ fontSize: '0.82rem' }}>
                  {cred.issuerName}
                </td>
                <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(cred.issuedAt).toLocaleDateString()}
                </td>
                <td>
                  <Badge status={cred.status} />
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedNFT(cred)}
                    >
                      <Eye size={13} /> Certificate
                    </button>
                    {cred.status === 'ACTIVE' && (
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => setRevokeTarget(cred)}
                      >
                        <XCircle size={13} /> Revoke
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Revocation Modal */}
      {revokeTarget && (
        <div className="modal-overlay" onClick={() => setRevokeTarget(null)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <AlertTriangle size={18} color="var(--status-revoked-text)" />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--status-revoked-text)' }}>Revoke Credential</h3>
              </div>
            </div>

            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                This credential will no longer be considered valid. Are you sure you want to revoke <strong>{revokeTarget.tokenId}</strong> for <em>"{revokeTarget.documentTitle}"</em>?
              </p>

              <div className="form-group">
                <label className="form-label">Official Revocation Reason</label>
                <textarea 
                  className="form-control"
                  rows={2}
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="e.g. Document superseded by Version 2 agreement deed."
                  required
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={() => setRevokeTarget(null)}>
                Cancel
              </button>
              <button 
                className="btn btn-danger btn-sm" 
                onClick={handleConfirmRevoke}
                disabled={!revokeReason || isRevoking}
              >
                {isRevoking ? 'Revoking...' : 'Revoke Credential'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedNFT && (
        <NFTCardModal 
          credential={selectedNFT}
          onClose={() => setSelectedNFT(null)}
        />
      )}
    </div>
  );
};
