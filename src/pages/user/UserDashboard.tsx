import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { DocumentItem, SoulboundToken } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { Badge } from '../../components/Badge';
import { NFTCardModal } from '../../components/NFTCardModal';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const UserDashboard: React.FC = () => {
  const currentUser = authService.getCurrentUser();
  const [userDocs, setUserDocs] = useState<DocumentItem[]>([]);
  const [userCreds, setUserCreds] = useState<SoulboundToken[]>([]);
  const [selectedNFT, setSelectedNFT] = useState<SoulboundToken | null>(null);

  useEffect(() => {
    if (currentUser) {
      const docs = documentService.getDocumentsByOwner(currentUser.id);
      setUserDocs(docs);

      credentialService.getAllCredentials().then(all => {
        const creds = all.filter(c => c.ownerId === currentUser.id);
        setUserCreds(creds);
      });
    }
  }, [currentUser?.id]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Vault</h1>
          <p className="page-subtitle">Welcome, {currentUser?.name} — {currentUser?.organization}</p>
        </div>
      </div>

      <div className="metrics-row">
        <div className="metric-block">
          <div className="metric-label">My Documents</div>
          <div className="metric-value">{userDocs.length}</div>
        </div>

        <div className="metric-block">
          <div className="metric-label">Active Credentials</div>
          <div className="metric-value" style={{ color: 'var(--status-active-text)' }}>
            {userCreds.filter(c => c.status === 'ACTIVE').length}
          </div>
        </div>
      </div>

      {/* User's Documents Table */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>My Registered Documents</h3>
        <div className="table-container">
          <table className="vv-table">
            <thead>
              <tr>
                <th>Document Title</th>
                <th>Type</th>
                <th>Credential Status</th>
                <th>SHA-256 Digest</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {userDocs.map(doc => {
                const currentVer = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];
                const linkedCred = userCreds.find(c => c.versionId === currentVer.id);

                return (
                  <tr key={doc.id}>
                    <td style={{ fontWeight: 600 }}>{doc.title}</td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{doc.type}</td>
                    <td>
                      {linkedCred ? (
                        <Badge status={linkedCred.status} />
                      ) : (
                        <span className="badge badge-pending">Not Minted</span>
                      )}
                    </td>
                    <td>
                      <HashDisplay hash={currentVer.sha256Hash} truncated={true} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <Link to={`/user/documents/${doc.id}`} className="btn btn-secondary btn-sm">
                          <Eye size={13} /> View
                        </Link>
                        {linkedCred && (
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedNFT(linkedCred)}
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

      {selectedNFT && (
        <NFTCardModal 
          credential={selectedNFT}
          onClose={() => setSelectedNFT(null)}
        />
      )}
    </div>
  );
};
