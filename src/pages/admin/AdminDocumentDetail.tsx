import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  ExternalLink, 
  Copy, 
  Check, 
  Eye, 
  RotateCcw
} from 'lucide-react';
import { DocumentItem, SoulboundToken } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { cryptoService } from '../../services/cryptoService';
import { nftService } from '../../services/nftService';
import { Badge } from '../../components/Badge';
import { NFTCardModal } from '../../components/NFTCardModal';
import { DocumentViewerModal } from '../../components/DocumentViewerModal';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const AdminDocumentDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [doc, setDoc] = useState<DocumentItem | null>(null);
  const [credential, setCredential] = useState<SoulboundToken | null>(null);
  const [isMinting, setIsMinting] = useState(false);
  const [showNFTModal, setShowNFTModal] = useState(false);
  const [showViewerModal, setShowViewerModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [tamperSuccessMsg, setTamperSuccessMsg] = useState<string | null>(null);

  const [showVersionModal, setShowVersionModal] = useState(false);
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [isAddingVersion, setIsAddingVersion] = useState(false);

  const loadData = async () => {
    if (!id) return;
    const documentItem = documentService.getDocumentById(id);
    setDoc(documentItem);

    if (documentItem) {
      const currentVer = documentItem.versions.find(v => v.id === documentItem.currentVersionId) || documentItem.versions[0];
      const allCreds = await credentialService.getAllCredentials();
      const cred = allCreds.find(c => c.versionId === currentVer.id);
      setCredential(cred || null);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (!doc) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Document Not Found</h2>
        <Link to="/admin/documents" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
          Back to Documents
        </Link>
      </div>
    );
  }

  const currentVersion = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];

  const handleMintSBT = async () => {
    setIsMinting(true);
    try {
      const minted = await credentialService.mintCredential({
        documentId: doc.id,
        versionId: currentVersion.id,
        ownerId: doc.ownerId,
        ownerName: doc.ownerName,
        documentType: doc.type,
        documentTitle: doc.title,
        documentHash: currentVersion.sha256Hash,
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems'
      });

      currentVersion.mintedTokenId = minted.tokenId;
      setCredential(minted);
      setShowNFTModal(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsMinting(false);
    }
  };

  const handleSimulateTamper = async () => {
    try {
      const modifiedHash = await documentService.simulateTamper(doc.id, currentVersion.id);
      setTamperSuccessMsg(`Document bytes modified in IndexedDB! New hash: ${cryptoService.truncateHash(modifiedHash)}`);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestoreFile = async () => {
    try {
      await documentService.restoreFilePayload(currentVersion.id, 'VERIVAULT RESTORED UNTAMPERED FILE CONTENT');
      setTamperSuccessMsg('Document bytes restored to clean state!');
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doc || !versionFile) return;

    setIsAddingVersion(true);
    try {
      if (credential && credential.status === 'ACTIVE') {
        const currentUser = authService.getCurrentUser();
        const revoker = currentUser ? `${currentUser.name} (${currentUser.role})` : 'Admin Authority';
        await credentialService.revokeCredential(
          credential.tokenId,
          `Document superseded by Version ${doc.versions.length + 1}`,
          revoker
        );
      }

      await documentService.addDocumentVersion(doc.id, versionFile);
      setShowVersionModal(false);
      setVersionFile(null);
      setTamperSuccessMsg(`New Version v${doc.versions.length + 1} uploaded! Previous credential auto-revoked as superseded.`);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsAddingVersion(false);
    }
  };

  const handleCopyLink = () => {
    if (!credential) return;
    const url = nftService.getVerificationUrl(credential.tokenId);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div>
      <div style={{ marginBottom: '0.85rem' }}>
        <Link to="/admin/documents" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to Documents
        </Link>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">{doc.title}</h1>
          <p className="page-subtitle">ID: {doc.id} | Type: {doc.type} | Owner: {doc.ownerName}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowVersionModal(true)}>
            <FileText size={14} /> Upload New Version
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowViewerModal(true)}>
            <Eye size={14} /> View Document Payload
          </button>
        </div>
      </div>

      {tamperSuccessMsg && (
        <div className="alert alert-warning">
          <AlertTriangle size={16} />
          <div style={{ flex: 1 }}>{tamperSuccessMsg}</div>
          <button className="btn btn-secondary btn-sm" onClick={() => setTamperSuccessMsg(null)}>Dismiss</button>
        </div>
      )}

      {/* Main Specifications Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem' }}>
        
        {/* Left: Metadata */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.6rem' }}>
            Document Specifications
          </h3>

          <div className="detail-grid" style={{ marginBottom: '1.25rem' }}>
            <div className="detail-item">
              <span className="detail-label">Owner</span>
              <span className="detail-value">{doc.ownerName}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Document Type</span>
              <span className="detail-value">{doc.type}</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">Active Version</span>
              <span className="detail-value">v{currentVersion.versionNumber} ({currentVersion.fileName})</span>
            </div>

            <div className="detail-item">
              <span className="detail-label">File Size</span>
              <span className="detail-value">{(currentVersion.fileSize / 1024).toFixed(1)} KB</span>
            </div>
          </div>

          <HashDisplay hash={currentVersion.sha256Hash} label="Registered SHA-256 Digest" truncated={false} />

          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
            <strong>Description:</strong> {doc.description || 'No legal description provided.'}
          </div>
        </div>

        {/* Right: Credential Status Panel */}
        <div className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Verification Credential</span>
            {credential && <Badge status={credential.status} />}
          </h3>

          {!credential ? (
            <div style={{ textAlign: 'center', padding: '1.75rem 1rem' }}>
              <Award size={40} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                No Soulbound Credential Minted
              </h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Minting an SBT creates a non-transferable blockchain credential record containing the document's SHA-256 hash.
              </p>
              <button 
                className="btn btn-primary btn-sm" 
                onClick={handleMintSBT}
                disabled={isMinting}
              >
                <Award size={15} />
                {isMinting ? 'Minting Credential Record...' : 'Mint Credential Record'}
              </button>
            </div>
          ) : (
            <div>
              <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '0.85rem 1rem', borderRadius: '6px', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--status-active-text)', fontWeight: 700, fontSize: '0.85rem' }}>
                  <CheckCircle2 size={16} /> Credential Record Active
                </div>
                <div className="font-mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                  {credential.tokenId}
                </div>
              </div>

              <div className="detail-grid" style={{ marginBottom: '1rem' }}>
                <div className="detail-item">
                  <span className="detail-label">Mock Transaction</span>
                  <span className="detail-value font-mono" style={{ fontSize: '0.78rem' }}>{credential.transactionId}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Block Number</span>
                  <span className="detail-value font-mono" style={{ fontSize: '0.78rem' }}>{credential.blockNumber}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issuer</span>
                  <span className="detail-value">{credential.issuerName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued At</span>
                  <span className="detail-value">{new Date(credential.issuedAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button className="btn btn-primary btn-sm" onClick={() => setShowNFTModal(true)}>
                  <Award size={14} /> View Certificate & QR
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleCopyLink}>
                  {copiedLink ? <Check size={14} color="var(--status-active-text)" /> : <Copy size={14} />}
                  {copiedLink ? 'Copied' : 'Copy Link'}
                </button>
                <a 
                  href={`/verify/${credential.tokenId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} /> Public Link
                </a>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Document Versions History Table */}
      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.85rem' }}>Document Versions Timeline</h3>
        <div className="table-container">
          <table className="vv-table">
            <thead>
              <tr>
                <th>Version</th>
                <th>File Name</th>
                <th>Size</th>
                <th>SHA-256 Digest</th>
                <th>Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {doc.versions.map(ver => (
                <tr key={ver.id}>
                  <td style={{ fontWeight: 600 }}>v{ver.versionNumber}</td>
                  <td>{ver.fileName}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(ver.fileSize / 1024).toFixed(1)} KB</td>
                  <td>
                    <HashDisplay hash={ver.sha256Hash} truncated={true} />
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(ver.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tamper Simulation Admin Controls */}
      <div className="card" style={{ border: '1px solid var(--status-tampered-border)', background: 'var(--status-tampered-bg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--status-tampered-text)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <AlertTriangle size={16} /> Prototype Tamper Simulation
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              Simulate document byte modification in IndexedDB file storage to verify automated SHA-256 hash mismatch detection.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-warning btn-sm" onClick={handleSimulateTamper}>
              Simulate Tampering
            </button>

            {currentVersion.isTampered && (
              <button className="btn btn-secondary btn-sm" onClick={handleRestoreFile}>
                <RotateCcw size={14} /> Restore File Payload
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Upload New Version Modal */}
      {showVersionModal && (
        <div className="modal-overlay" onClick={() => setShowVersionModal(false)}>
          <div className="modal-content" style={{ maxWidth: '520px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Upload Version v{doc.versions.length + 1}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowVersionModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddVersion}>
              <div className="modal-body">
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Uploading a new version computes a new SHA-256 hash digest. If a previous credential exists for Version {currentVersion.versionNumber}, it will be automatically revoked as superseded.
                </p>

                <div className="form-group">
                  <label className="form-label">Version File (PDF, PNG, JPG)</label>
                  <input 
                    type="file" 
                    className="form-control"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => e.target.files && setVersionFile(e.target.files[0])}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowVersionModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={!versionFile || isAddingVersion}>
                  {isAddingVersion ? 'Processing...' : `Create Version v${doc.versions.length + 1}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNFTModal && credential && (
        <NFTCardModal 
          credential={credential}
          onClose={() => setShowNFTModal(false)}
        />
      )}

      {showViewerModal && (
        <DocumentViewerModal 
          documentItem={doc}
          onClose={() => setShowViewerModal(false)}
        />
      )}
    </div>
  );
};
