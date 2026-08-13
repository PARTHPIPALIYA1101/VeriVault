import React, { useEffect, useState } from 'react';
import { QrCode, ExternalLink, Copy, Check } from 'lucide-react';
import { SoulboundToken } from '../../types';
import { credentialService } from '../../services/credentialService';
import { authService } from '../../services/authService';
import { nftService } from '../../services/nftService';
import { Badge } from '../../components/Badge';
import { NFTCardModal } from '../../components/NFTCardModal';

export const UserCredentials: React.FC = () => {
  const currentUser = authService.getCurrentUser();
  const [credentials, setCredentials] = useState<SoulboundToken[]>([]);
  const [selectedNFT, setSelectedNFT] = useState<SoulboundToken | null>(null);
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      credentialService.getAllCredentials().then(all => {
        const userCreds = all.filter(c => c.ownerId === currentUser.id);
        setCredentials(userCreds);
      });
    }
  }, [currentUser?.id]);

  const handleCopyLink = (tokenId: string) => {
    const url = nftService.getVerificationUrl(tokenId);
    navigator.clipboard.writeText(url);
    setCopiedTokenId(tokenId);
    setTimeout(() => setCopiedTokenId(null), 2000);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Credentials</h1>
          <p className="page-subtitle">Digital security credentials issued to your legal documents.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
        {credentials.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem', color: 'var(--text-muted)', gridColumn: '1 / -1', marginBottom: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No credentials issued yet</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>Credentials will appear here once your documents are minted by the authority.</div>
          </div>
        ) : credentials.map(cred => (
          <div key={cred.tokenId} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', marginBottom: 0 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
                <span className="font-mono" style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {cred.tokenId}
                </span>
                <Badge status={cred.status} />
              </div>

              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                {cred.documentTitle}
              </h3>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
                Type: <strong>{cred.documentType}</strong>
              </div>

              <div style={{ background: 'var(--bg-main)', padding: '0.65rem 0.75rem', borderRadius: '4px', border: '1px solid var(--border-light)', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                <div>Issuer: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{cred.issuerName}</span></div>
                <div>Issued Date: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{new Date(cred.issuedAt).toLocaleDateString()}</span></div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => setSelectedNFT(cred)}
                style={{ flex: 1 }}
              >
                <QrCode size={13} /> View Credential
              </button>

              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => handleCopyLink(cred.tokenId)}
                title="Copy Link"
              >
                {copiedTokenId === cred.tokenId ? <Check size={13} color="var(--status-active-text)" /> : <Copy size={13} />}
              </button>

              <a 
                href={`/verify/${cred.tokenId}`} 
                target="_blank" 
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
                title="Verification Route"
              >
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        ))}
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
