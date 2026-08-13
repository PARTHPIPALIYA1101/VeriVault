import React, { useEffect, useState } from 'react';
import { ExternalLink, QrCode, Globe } from 'lucide-react';
import { VerificationRecord } from '../../types';
import { verificationService } from '../../services/verificationService';
import { Badge } from '../../components/Badge';

export const AdminVerifications: React.FC = () => {
  const [records, setRecords] = useState<VerificationRecord[]>([]);

  useEffect(() => {
    setRecords(verificationService.getAllVerifications());
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Verification Audit Trail</h1>
          <p className="page-subtitle">Historical audit log of all verification queries and QR scans.</p>
        </div>
      </div>

      <div className="table-container">
        <table className="vv-table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Credential ID</th>
              <th>Outcome</th>
              <th>Timestamp</th>
              <th>Method</th>
              <th>User Agent</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No verification records yet</div>
                  <div style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>Verification scans and QR lookups will be logged here.</div>
                </td>
              </tr>
            ) : records.map(rec => (
              <tr key={rec.id}>
                <td className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {rec.id}
                </td>
                <td className="font-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {rec.tokenId}
                </td>
                <td>
                  <Badge status={rec.result} />
                </td>
                <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {new Date(rec.timestamp).toLocaleString()}
                </td>
                <td style={{ fontSize: '0.78rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    {rec.scannedVia === 'QR Scan' ? <QrCode size={11} color="var(--brand-accent)" /> : <Globe size={11} color="var(--text-muted)" />}
                    {rec.scannedVia}
                  </span>
                </td>
                <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {rec.userAgent}
                </td>
                <td>
                  <a 
                    href={`/verify/${rec.tokenId}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.78rem', color: 'var(--brand-accent)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px', fontWeight: 500 }}
                  >
                    View Page <ExternalLink size={11} />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
