import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { DocumentType, DocumentItem } from '../types';
import { documentService } from '../services/documentService';
import { DEMO_USERS } from '../services/authService';
import { HashDisplay } from './ui/HashDisplay';

interface UploadModalProps {
  onClose: () => void;
  onUploaded: (newDoc: DocumentItem) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUploaded }) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState<DocumentType>('Property Agreement');
  const [ownerId, setOwnerId] = useState(DEMO_USERS[1].id);
  const [description, setDescription] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedHash, setUploadedHash] = useState<string | null>(null);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !title) return;

    setIsUploading(true);
    try {
      const selectedOwner = DEMO_USERS.find(u => u.id === ownerId) || DEMO_USERS[1];
      const newDoc = await documentService.uploadDocument({
        title,
        type: docType,
        ownerId: selectedOwner.id,
        ownerName: selectedOwner.name,
        description,
        file: selectedFile
      });

      const initialVer = newDoc.versions[0];
      setUploadedHash(initialVer.sha256Hash);
      setTimeout(() => {
        onUploaded(newDoc);
      }, 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Upload size={18} color="var(--brand-primary)" />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Upload Legal Document</h3>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {uploadedHash ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
                <CheckCircle2 size={42} color="var(--status-active-text)" style={{ margin: '0 auto 0.75rem' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>
                  Document Stored & Hash Generated
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  The file payload has been stored in IndexedDB application storage and an authoritative SHA-256 hash digest was calculated.
                </p>
                <HashDisplay hash={uploadedHash} label="Authoritative SHA-256 Digest" truncated={false} />
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Document File (PDF, PNG, JPG, JPEG)</label>
                  <div 
                    className="dropzone"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    onClick={() => document.getElementById('file-input')?.click()}
                  >
                    <input 
                      type="file" 
                      id="file-input"
                      accept=".pdf,.png,.jpg,.jpeg"
                      style={{ display: 'none' }}
                      onChange={handleFileSelect}
                    />
                    {selectedFile ? (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.65rem' }}>
                        <FileText size={22} color="var(--brand-accent)" />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{selectedFile.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <Upload size={28} color="var(--text-muted)" style={{ margin: '0 auto 0.5rem' }} />
                        <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.88rem' }}>Drag & drop document here or click to browse</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          Supports PDF, PNG, JPG, JPEG (Persisted in IndexedDB)
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Document Title</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="e.g. Property Sales & Purchase Agreement 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">Document Type</label>
                    <select 
                      className="form-control"
                      value={docType}
                      onChange={(e) => setDocType(e.target.value as DocumentType)}
                    >
                      <option value="Property Agreement">Property Agreement</option>
                      <option value="Legal Contract">Legal Contract</option>
                      <option value="Certificate">Certificate</option>
                      <option value="Identity Document">Identity Document</option>
                      <option value="Court Document">Court Document</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Assigned Owner</label>
                    <select 
                      className="form-control"
                      value={ownerId}
                      onChange={(e) => setOwnerId(e.target.value)}
                    >
                      {DEMO_USERS.filter(u => u.role === 'USER').map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.organization})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Description / Legal Scope</label>
                  <textarea 
                    className="form-control"
                    rows={2}
                    placeholder="Brief description of the document purpose..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          {!uploadedHash && (
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary btn-sm"
                disabled={!selectedFile || !title || isUploading}
              >
                {isUploading ? 'Saving & Computing Hash...' : 'Upload & Compute Hash'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
