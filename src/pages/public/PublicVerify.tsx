import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  HelpCircle, 
  Lock, 
  ShieldCheck
} from 'lucide-react';
import { PublicVerificationDetails } from '../../types';
import { verificationService } from '../../services/verificationService';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const PublicVerify: React.FC = () => {
  const { tokenId } = useParams<{ tokenId: string }>();
  const [details, setDetails] = useState<PublicVerificationDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (tokenId) {
      setLoading(true);
      verificationService.verifyToken(tokenId, 'QR Scan').then((res) => {
        setDetails(res);
        setLoading(false);

        // Update page title based on outcome
        const titleMap: Record<string, string> = {
          VERIFIED: `✓ Verified — ${res.documentTitle || tokenId}`,
          REVOKED: `! Revoked — ${res.documentTitle || tokenId}`,
          TAMPERED: `× Tampered — ${res.documentTitle || tokenId}`,
          NOT_FOUND: `? Not Found — ${tokenId}`
        };
        document.title = `${titleMap[res.outcome] || tokenId} — VeriVault`;
      });
    }

    return () => { document.title = 'VeriVault — Blockchain-Backed Legal Document eVault'; };
  }, [tokenId]);

  if (loading) {
    return (
      <div className="verify-portal-bg" style={{ justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShieldCheck size={42} color="var(--brand-accent)" style={{ margin: '0 auto 1rem', display: 'block' }} />
          <h2 style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1.2rem' }}>Verifying Document Authenticity...</h2>
          <p style={{ fontSize: '0.85rem', marginTop: '0.3rem' }}>Checking VeriVault credential registry...</p>
        </div>
      </div>
    );
  }

  if (!details) return null;

  return (
    <div className="verify-portal-bg">
      
      {/* Brand Header */}
      <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
          <ShieldCheck size={24} color="var(--brand-accent)" />
          <span style={{ fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.3px', color: 'var(--text-primary)' }}>VeriVault</span>
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Official Document Verification Portal
        </div>
      </div>

      <div className="verify-certificate-card">

        {/* 1. VERIFIED STATE */}
        {details.outcome === 'VERIFIED' && (
          <div>
            <div className="verify-cert-header verify-cert-verified">
              <CheckCircle2 size={48} color="var(--status-active-text)" style={{ margin: '0 auto 0.75rem' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
                ✓ DOCUMENT VERIFIED
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--status-active-text)', fontWeight: 600, marginTop: '0.25rem' }}>
                The document matches the registered credential record.
              </p>
            </div>

            <div style={{ padding: '1.75rem 2rem' }}>
              <div className="detail-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="detail-item">
                  <span className="detail-label">Document Title</span>
                  <span className="detail-value" style={{ fontWeight: 700, fontSize: '1.05rem' }}>{details.documentTitle}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Document Type</span>
                  <span className="detail-value">{details.documentType}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued To (Owner)</span>
                  <span className="detail-value" style={{ fontWeight: 700, color: 'var(--brand-accent)' }}>{details.ownerName || 'Verified Beneficiary'}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Credential ID</span>
                  <span className="detail-value font-mono" style={{ fontWeight: 700 }}>{details.tokenId}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued Date</span>
                  <span className="detail-value">{new Date(details.issuedAt!).toLocaleDateString()}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued By</span>
                  <span className="detail-value">{details.issuerName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Organization</span>
                  <span className="detail-value">{details.issuerOrganization}</span>
                </div>
              </div>

              {/* Technical Hash Verification */}
              <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '6px', border: '1px solid var(--border-light)', marginBottom: '1.25rem' }}>
                <HashDisplay hash={details.registeredHash!} label="Registered SHA-256 Digest" truncated={false} />
                <div style={{ fontSize: '0.78rem', color: 'var(--status-active-text)', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                  <CheckCircle2 size={13} /> True match with storage document payload
                </div>
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-light)', paddingTop: '0.85rem' }}>
                Blockchain Block: <span className="font-mono">{details.blockNumber}</span> | Transaction: <span className="font-mono">{details.transactionId}</span>
              </div>
            </div>
          </div>
        )}

        {/* 2. REVOKED STATE */}
        {details.outcome === 'REVOKED' && (
          <div>
            <div className="verify-cert-header verify-cert-revoked">
              <AlertTriangle size={48} color="var(--status-revoked-text)" style={{ margin: '0 auto 0.75rem' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--status-revoked-text)', letterSpacing: '-0.3px' }}>
                ! CREDENTIAL REVOKED
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--status-revoked-text)', fontWeight: 600, marginTop: '0.25rem' }}>
                This legal credential was invalidated by the issuing authority.
              </p>
            </div>

            <div style={{ padding: '1.75rem 2rem' }}>
              <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
                <XCircle size={18} />
                <div>
                  <strong>Official Revocation Reason:</strong>
                  <div style={{ marginTop: '0.2rem', fontSize: '0.9rem', fontWeight: 600 }}>{details.revocationReason}</div>
                  <div style={{ fontSize: '0.78rem', marginTop: '0.25rem', opacity: 0.85 }}>
                    Revoked By: {details.revokedBy} | Date: {new Date(details.revokedAt!).toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="detail-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="detail-item">
                  <span className="detail-label">Document Title</span>
                  <span className="detail-value">{details.documentTitle}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued To (Owner)</span>
                  <span className="detail-value" style={{ fontWeight: 600 }}>{details.ownerName || 'Verified Beneficiary'}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Credential ID</span>
                  <span className="detail-value font-mono" style={{ color: 'var(--status-revoked-text)' }}>{details.tokenId}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued By</span>
                  <span className="detail-value">{details.issuerName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Originally Issued</span>
                  <span className="detail-value">{new Date(details.issuedAt!).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. TAMPERED STATE */}
        {details.outcome === 'TAMPERED' && (
          <div>
            <div className="verify-cert-header verify-cert-tampered">
              <XCircle size={48} color="var(--status-tampered-text)" style={{ margin: '0 auto 0.75rem' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--status-tampered-text)', letterSpacing: '-0.3px' }}>
                × DOCUMENT INTEGRITY FAILED
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--status-tampered-text)', fontWeight: 600, marginTop: '0.25rem' }}>
                Cryptographic Hash Mismatch Detected — File Altered
              </p>
            </div>

            <div style={{ padding: '1.75rem 2rem' }}>
              <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
                <AlertTriangle size={18} />
                <div>
                  <strong>Warning: Document Content Has Been Modified</strong>
                  <div style={{ marginTop: '0.2rem', fontSize: '0.82rem' }}>
                    The current document file payload does not match the original hash digest registered with this credential.
                  </div>
                </div>
              </div>

              <div className="detail-grid" style={{ marginBottom: '1.25rem' }}>
                <div className="detail-item">
                  <span className="detail-label">Document Title</span>
                  <span className="detail-value" style={{ fontWeight: 700 }}>{details.documentTitle}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued To (Owner)</span>
                  <span className="detail-value" style={{ fontWeight: 700, color: 'var(--status-tampered-text)' }}>{details.ownerName || 'Verified Beneficiary'}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Credential ID</span>
                  <span className="detail-value font-mono">{details.tokenId}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Issued By</span>
                  <span className="detail-value">{details.issuerName}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <HashDisplay hash={details.registeredHash!} label="Registered Original Hash" truncated={true} />
                </div>
                <div>
                  <HashDisplay hash={details.currentHash!} label="Current File Payload Hash" truncated={true} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. TOKEN NOT FOUND STATE */}
        {details.outcome === 'NOT_FOUND' && (
          <div>
            <div className="verify-cert-header verify-cert-notfound">
              <HelpCircle size={48} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
                ? CREDENTIAL NOT FOUND
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Token ID is not registered on VeriVault Authority network.
              </p>
            </div>

            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                No Soulbound Credential record exists for <strong>{details.tokenId}</strong>. Please verify the credential ID or QR scan URL.
              </p>
            </div>
          </div>
        )}

        {/* Certificate Footer — Privacy Notice */}
        <div style={{ padding: '1rem 2rem', backgroundColor: 'var(--bg-main)', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={14} />
            <span>This portal verifies document authenticity only. Original documents are never exposed publicly.</span>
          </div>
        </div>

      </div>
    </div>
  );
};
