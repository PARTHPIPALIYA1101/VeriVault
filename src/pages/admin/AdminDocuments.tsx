import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Filter, Eye, FileText } from 'lucide-react';
import { DocumentItem, SoulboundToken } from '../../types';
import { documentService } from '../../services/documentService';
import { credentialService } from '../../services/credentialService';
import { Badge } from '../../components/Badge';
import { UploadModal } from '../../components/UploadModal';
import { HashDisplay } from '../../components/ui/HashDisplay';

export const AdminDocuments: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [credentials, setCredentials] = useState<SoulboundToken[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [showUploadModal, setShowUploadModal] = useState(false);

  const loadData = () => {
    setDocuments(documentService.getAllDocuments());
    credentialService.getAllCredentials().then(c => setCredentials(c));
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          doc.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'ALL' || doc.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Documents</h1>
          <p className="page-subtitle">Manage registered legal documents and their verification credentials.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowUploadModal(true)}>
          <Plus size={15} />
          Upload Document
        </button>
      </div>

      {/* Toolbar Filter */}
      <div className="card" style={{ padding: '0.85rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        <div className="navbar-search" style={{ width: '340px' }}>
          <Search size={15} color="var(--text-muted)" />
          <input 
            type="text"
            placeholder="Search documents by title, owner, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Filter size={15} color="var(--text-muted)" />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Type:</span>
          <select 
            className="form-control" 
            style={{ width: '190px', padding: '0.35rem 0.55rem', fontSize: '0.82rem' }}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="ALL">All Types</option>
            <option value="Property Agreement">Property Agreement</option>
            <option value="Legal Contract">Legal Contract</option>
            <option value="Certificate">Certificate</option>
            <option value="Identity Document">Identity Document</option>
            <option value="Court Document">Court Document</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Documents Registry Table */}
      <div className="table-container">
        <table className="vv-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Document Title</th>
              <th>Owner</th>
              <th>Type</th>
              <th>Version</th>
              <th>SHA-256 Digest</th>
              <th>Credential</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDocs.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  <FileText size={28} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No documents found</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                    {searchTerm || selectedType !== 'ALL' ? 'Try adjusting your search or filter criteria.' : 'Upload a document to get started.'}
                  </div>
                </td>
              </tr>
            ) : filteredDocs.map(doc => {
              const currentVer = doc.versions.find(v => v.id === doc.currentVersionId) || doc.versions[0];
              const linkedCred = credentials.find(c => c.versionId === currentVer.id);

              return (
                <tr key={doc.id}>
                  <td className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {doc.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{doc.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <FileText size={11} /> {currentVer.fileName}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {doc.ownerName}
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {doc.type}
                  </td>
                  <td style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                    v{currentVer.versionNumber}
                  </td>
                  <td>
                    <HashDisplay hash={currentVer.sha256Hash} truncated={true} />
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
                    <Link to={`/admin/documents/${doc.id}`} className="btn btn-secondary btn-sm">
                      <Eye size={13} /> View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
    </div>
  );
};
