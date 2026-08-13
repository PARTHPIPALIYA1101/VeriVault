import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { DocumentItem, SoulboundToken } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { Badge } from '../../components/Badge';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const UserDocuments: React.FC = () => {
  const currentUser = authService.getCurrentUser();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [credentials, setCredentials] = useState<SoulboundToken[]>([]);

  useEffect(() => {
    if (currentUser) {
      const docs = documentService.getDocumentsByOwner(currentUser.id);
      setDocuments(docs);
      credentialService.getAllCredentials().then(c => setCredentials(c));
    }
  }, [currentUser?.id]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Documents</h1>
          <p className="page-subtitle">Your private legal documents and verification records.</p>
        </div>
      </div>

      <div className="table-container">
        <table className="vv-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Document Title</th>
              <th>Type</th>
              <th>Credential Status</th>
              <th>SHA-256 Digest</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {documents.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No documents assigned to your account</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>Contact your administrator to register legal documents.</div>
                </td>
              </tr>
            ) : documents.map(doc => {
              const currentVer = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];
              const cred = credentials.find(c => c.versionId === currentVer.id);

              return (
                <tr key={doc.id}>
                  <td className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {doc.id}
                  </td>
                  <td style={{ fontWeight: 600 }}>{doc.title}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{doc.type}</td>
                  <td>
                    {cred ? <Badge status={cred.status} /> : <span className="badge badge-pending">Not Minted</span>}
                  </td>
                  <td>
                    <HashDisplay hash={currentVer.sha256Hash} truncated={true} />
                  </td>
                  <td>
                    <Link to={`/user/documents/${doc.id}`} className="btn btn-secondary btn-sm">
                      <Eye size={13} /> Details
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
