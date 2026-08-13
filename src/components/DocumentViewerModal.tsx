import React, { useEffect, useState } from 'react';
import { X, FileText, Download, AlertTriangle } from 'lucide-react';
import { DocumentItem } from '../types';
import { documentService } from '../services/documentService';
import { cryptoService } from '../services/cryptoService';
import { authService } from '../services/authService';
import { HashDisplay } from './ui/HashDisplay';

interface DocumentViewerModalProps {
  documentItem: DocumentItem | null;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({ documentItem, onClose }) => {
  const [textContent, setTextContent] = useState<string>('');
  const [liveHash, setLiveHash] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const currentUser = authService.getCurrentUser();

  const currentVersion = documentItem?.versions.find(v => v.id === documentItem.currentVersionId) || documentItem?.versions[0];

  useEffect(() => {
    if (documentItem && currentVersion) {
      setLoading(true);
      documentService.getVersionFilePayload(currentVersion.id).then((buffer) => {
        if (buffer) {
          const decoder = new TextDecoder();
          const text = decoder.decode(buffer);
          setTextContent(text);
          cryptoService.calculateSHA256(buffer).then(h => setLiveHash(h));
        } else {
          setTextContent('No file payload found in storage.');
        }
        setLoading(false);
      });
    }
  }, [documentItem, currentVersion]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!documentItem || !currentVersion) return null;

  const isAuthorized = authService.canAccessDocument(currentUser, documentItem);

  const handleDownloadFile = () => {
    documentService.getVersionFilePayload(currentVersion.id).then((buffer) => {
      if (!buffer) return;
      const blob = new Blob([buffer], { type: currentVersion.mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = currentVersion.fileName;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--brand-accent)" />
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{documentItem.title}</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {documentItem.id} | Owner: {documentItem.ownerName}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {!isAuthorized ? (
            <div className="alert alert-danger">
              <AlertTriangle size={16} />
              <div>
                <strong>Access Denied:</strong> You are not authorized to view this document file. Only the document owner or system administrator has access permissions.
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.1rem' }}>
                <div>
                  <HashDisplay hash={currentVersion.sha256Hash} label="Registered Hash" truncated={true} />
                </div>
                <div>
                  <HashDisplay hash={liveHash || currentVersion.sha256Hash} label="Current Payload Hash" truncated={true} />
                </div>
              </div>

              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                IndexedDB Storage Payload Preview ({currentVersion.fileName}):
              </div>

              <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-medium)', borderRadius: '6px', padding: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-primary)', minHeight: '140px', maxHeight: '260px', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                {loading ? 'Loading file payload from IndexedDB...' : textContent}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
          {isAuthorized && (
            <button className="btn btn-primary btn-sm" onClick={handleDownloadFile}>
              <Download size={14} />
              Download Payload File
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
