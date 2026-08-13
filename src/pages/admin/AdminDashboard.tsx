import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  ExternalLink, 
  Eye
} from 'lucide-react';
import { DocumentItem, SoulboundToken, VerificationRecord } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { verificationService } from '../../services/verificationService';
import { Badge } from '../../components/Badge';
import { UploadModal } from '../../components/UploadModal';
import { NFTCardModal } from '../../components/NFTCardModal';

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export const AdminDashboard: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [credentials, setCredentials] = useState<SoulboundToken[]>([]);
  const [verifications, setVerifications] = useState<VerificationRecord[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedNFTCredential, setSelectedNFTCredential] = useState<SoulboundToken | null>(null);

  const loadData = () => {
    setDocuments(documentService.getAllDocuments());
    credentialService.getAllCredentials().then(c => setCredentials(c));
    setVerifications(verificationService.getAllVerifications());
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeCreds = credentials.filter(c => c.status === 'ACTIVE');
  const revokedCreds = credentials.filter(c => c.status === 'REVOKED');

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Monitor document credentials and verification activity.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowUploadModal(true)}>
          <Plus size={15} />
          Upload Document
        </button>
      </div>

      {/* Compact Metrics Row */}
      <div className="metrics-row">
        <div className="metric-block">
          <div className="metric-label">Documents</div>
          <div className="metric-value">{documents.length}</div>
          <div className="metric-sub">Registered in eVault</div>
        </div>

        <div className="metric-block">
          <div className="metric-label">Active Credentials</div>
          <div className="metric-value" style={{ color: 'var(--status-active-text)' }}>{activeCreds.length}</div>
          <div className="metric-sub">Minted SBT records</div>
        </div>

        <div className="metric-block">
          <div className="metric-label">Revoked Credentials</div>
          <div className="metric-value" style={{ color: 'var(--status-revoked-text)' }}>{revokedCreds.length}</div>
          <div className="metric-sub">Invalidated credentials</div>
        </div>

        <div className="metric-block">
          <div className="metric-label">Verifications</div>
          <div className="metric-value">{verifications.length}</div>
          <div className="metric-sub">Public & audit log scans</div>
        </div>
      </div>

      {/* Main Two-Column Console Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem' }}>
        
        {/* Recent Documents Registry Table */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Registered Documents</h3>
            <Link to="/admin/documents" style={{ color: 'var(--brand-accent)', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 600 }}>
              View All Documents →
            </Link>
          </div>

          <div className="table-container">
            <table className="vv-table">
              <thead>
                <tr>
                  <th>Document Title</th>
                  <th>Owner</th>
                  <th>Type</th>
                  <th>Credential</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.slice(0, 5).map(doc => {
                  const currentVer = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];
                  const linkedCred = credentials.find(c => c.versionId === currentVer.id);

                  return (
                    <tr key={doc.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.title}</div>
                        <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                          ID: {doc.id}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{doc.ownerName}</td>
                      <td>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{doc.type}</span>
                      </td>
                      <td>
                        {linkedCred ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Badge status={linkedCred.status} />
                            <span className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                              {linkedCred.tokenId}
                            </span>
                          </div>
                        ) : (
                          <span className="badge badge-pending">Not Minted</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <Link to={`/admin/documents/${doc.id}`} className="btn btn-secondary btn-sm">
                            <Eye size={13} /> Details
                          </Link>
                          {linkedCred && (
                            <button 
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelectedNFTCredential(linkedCred)}
                              title="View Credential Certificate"
                            >
                              Certificate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification Activity Feed */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Verification Activity</h3>
            <Link to="/admin/verifications" style={{ color: 'var(--brand-accent)', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 600 }}>
              Audit Trail →
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {verifications.slice(0, 6).map(v => (
              <div 
                key={v.id} 
                style={{ 
                  background: 'var(--bg-main)', 
                  padding: '0.65rem 0.85rem', 
                  borderRadius: '6px', 
                  border: '1px solid var(--border-light)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className="font-mono" style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                      {v.tokenId}
                    </span>
                    <Badge status={v.result} />
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    Via {v.scannedVia}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }} title={new Date(v.timestamp).toLocaleString()}>
                    {timeAgo(v.timestamp)}
                  </div>
                  <a 
                    href={`/verify/${v.tokenId}`} 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ fontSize: '0.75rem', color: 'var(--brand-accent)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px' }}
                  >
                    Verify <ExternalLink size={10} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {showUploadModal && (
        <UploadModal 
          onClose={() => setShowUploadModal(false)}
          onUploaded={() => {
            setShowUploadModal(false);
            loadData();
          }}
        />
      )}

      {selectedNFTCredential && (
        <NFTCardModal 
          credential={selectedNFTCredential}
          onClose={() => setSelectedNFTCredential(null)}
        />
      )}
    </div>
  );
};
