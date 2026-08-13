import React, { useEffect, useState } from 'react';
import { X, Download, ExternalLink, Copy, Check, ShieldCheck } from 'lucide-react';
import { SoulboundToken } from '../types';
import { nftService } from '../services/nftService';

interface NFTCardModalProps {
  credential: SoulboundToken | null;
  onClose: () => void;
}

export const NFTCardModal: React.FC<NFTCardModalProps> = ({ credential, onClose }) => {
  const [artworkDataUrl, setArtworkDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (credential) {
      setLoading(true);
      nftService.generateNFTArtworkCanvas(credential).then((dataUrl) => {
        setArtworkDataUrl(dataUrl);
        setLoading(false);
      });
    }
  }, [credential]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!credential) return null;

  const verificationUrl = nftService.getVerificationUrl(credential.tokenId);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!artworkDataUrl) return;
    const a = document.createElement('a');
    a.href = artworkDataUrl;
    a.download = `VeriVault_${credential.tokenId}_Credential_Certificate.png`;
    a.click();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="var(--brand-primary)" />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Digital Security Credential</h3>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ textAlign: 'center', padding: '1.25rem' }}>
          {loading ? (
            <div style={{ padding: '3rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Generating formal digital credential certificate...
            </div>
          ) : (
            <div>
              <div style={{ background: '#f8fafc', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem', border: '1px solid var(--border-light)', display: 'inline-block' }}>
                <img 
                  src={artworkDataUrl} 
                  alt={`Credential ${credential.tokenId}`}
                  style={{ maxWidth: '100%', maxHeight: '440px', borderRadius: '4px', boxShadow: 'var(--shadow-md)' }}
                />
              </div>

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                Verification URL encoded in QR Code:
              </div>
              <div style={{ background: 'var(--bg-main)', padding: '0.4rem 0.75rem', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-primary)', marginBottom: '1rem', border: '1px solid var(--border-light)', overflowX: 'auto' }}>
                {verificationUrl}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <a 
            href={`/verify/${credential.tokenId}`} 
            target="_blank" 
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
          >
            <ExternalLink size={14} />
            Verification Page
          </a>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleCopyLink}>
              {copied ? <Check size={14} color="var(--status-active-text)" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleDownload} disabled={loading}>
              <Download size={14} />
              Download Certificate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
