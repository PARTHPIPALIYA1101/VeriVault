import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { cryptoService } from '../../services/cryptoService';

interface HashDisplayProps {
  hash: string;
  label?: string;
  truncated?: boolean;
}

export const HashDisplay: React.FC<HashDisplayProps> = ({ hash, label, truncated = true }) => {
  const [copied, setCopied] = useState(false);
  const [showFull, setShowFull] = useState(!truncated);

  const displayHash = showFull ? hash : cryptoService.truncateHash(hash, 10, 10);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ margin: '0.25rem 0' }}>
      {label && (
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.2rem' }}>
          {label}
        </div>
      )}
      <div className="hash-container">
        <span 
          className="hash-text" 
          title={showFull ? 'Click to collapse' : 'Click to show full hash'}
          style={{ cursor: 'pointer' }}
          onClick={() => setShowFull(!showFull)}
        >
          {displayHash}
        </span>
        <button 
          type="button"
          onClick={handleCopy}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}
          title="Copy full hash"
        >
          {copied ? <Check size={14} color="var(--status-active-text)" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
};
