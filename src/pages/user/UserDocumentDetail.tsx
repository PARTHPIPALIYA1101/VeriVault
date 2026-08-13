import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Eye, Award } from 'lucide-react';
import { DocumentItem, SoulboundToken } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { Badge } from '../../components/Badge';
import { DocumentViewerModal } from '../../components/DocumentViewerModal';
import { NFTCardModal } from '../../components/NFTCardModal';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const UserDocumentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [credential, setCredential] = useState<SoulboundToken | null>(null);
  const [showViewer, setShowViewer] = useState(false);
  const [showNFTModal, setShowNFTModal] = useState(false);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    if (id) {
      const item = documentService.getDocumentById(id);
      setDoc(item);

      if (item) {
        const currentVer = item.versions.find(v => v.id === item.currentVersionId) || item.versions[0];
        credentialService.getAllCredentials().then(all => {
          const cred = all.find(c => c.versionId === currentVer.id);
          setCredential(cred || null);
        });
      }
    }
  }, [id]);

  if (!doc) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Document Not Found</h2>
        <Link to="/user/documents" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
          Back to My Documents
        </Link>
      </div>
    );
  }

  const isAuthorized = authService.canAccessDocument(currentUser, doc);

  if (!isAuthorized) {
    return (
      <div style={{ padding: '3rem 1rem', maxWidth: '540px', margin: '0 auto', textAlign: 'center' }}>
        <div className="alert alert-danger" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <AlertTriangle size={36} color="var(--status-revoked-text)" style={{ marginBottom: '0.75rem' }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--status-revoked-text)' }}>Access Denied — Ownership Required</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
            You are signed in as <strong>{currentUser?.name}</strong>. This private document belongs to <strong>{doc.ownerName}</strong>. Access is restricted to document owners and system administrators.
          </p>
        </div>
        <Link to="/user/documents" className="btn btn-secondary btn-sm" style={{ marginTop: '1.25rem' }}>
          Return to My Documents
        </Link>
      </div>
    );
  }

  const currentVersion = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];

  return (
    <div>
      <div style={{ marginBottom: '0.85rem' }}>
        <Link to="/user/documents" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to My Documents
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">{doc.title}</h1>
          <p className="page-subtitle">ID: {doc.id} | Type: {doc.type}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button className="btn btn-primary btn-sm" onClick={() => setShowViewer(true)}>
            <Eye size={14} /> View Document Payload
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.6rem' }}>
            Document Specifications
          </h3>

          <div className="detail-grid" style={{ marginBottom: '1.25rem' }}>
            <div className="detail-item">
              <span className="detail-label">Owner</span>
              <span className="detail-value">{doc.ownerName}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Type</span>
              <span className="detail-value">{doc.type}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Active Version</span>
              <span className="detail-value">v{currentVersion.versionNumber}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">File Size</span>
              <span className="detail-value">{(currentVersion.fileSize / 1024).toFixed(1)} KB</span>
            </div>
          </div>

          <HashDisplay hash={currentVersion.sha256Hash} label="Registered SHA-256 Digest" truncated={false} />
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Blockchain Credential</span>
            {credential && <Badge status={credential.status} />}
          </h3>

          {credential ? (
            <div>
              <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.85rem' }}>
                {credential.tokenId}
              </div>

              <div className="detail-grid" style={{ marginBottom: '1.25rem' }}>
                <div className="detail-item">
                  <span className="detail-label">Issuing Authority</span>
                  <span className="detail-value">{credential.issuerName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Date Issued</span>
                  <span className="detail-value">{new Date(credential.issuedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <button className="btn btn-secondary btn-sm" onClick={() => setShowNFTModal(true)}>
                <Award size={14} /> View Certificate & QR
              </button>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No credential minted for this document version yet.
            </div>
          )}
        </div>
      </div>

      {showViewer && (
        <DocumentViewerModal 
          documentItem={doc}
          onClose={() => setShowViewer(false)}
        />
      )}

      {showNFTModal && credential && (
        <NFTCardModal 
          credential={credential}
          onClose={() => setShowNFTModal(false)}
        />
      )}
    </div>
  );
};
