import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Clock, HelpCircle } from 'lucide-react';
import { CredentialStatus, VerificationOutcome } from '../types';

interface BadgeProps {
  status: CredentialStatus | VerificationOutcome;
}

export const Badge: React.FC<BadgeProps> = ({ status }) => {
  switch (status) {
    case 'ACTIVE':
    case 'VERIFIED':
      return (
        <span className="badge badge-active">
          <CheckCircle2 size={12} />
          {status === 'ACTIVE' ? 'ACTIVE' : 'VERIFIED'}
        </span>
      );
    case 'REVOKED':
      return (
        <span className="badge badge-revoked">
          <XCircle size={12} />
          REVOKED
        </span>
      );
    case 'TAMPERED':
      return (
        <span className="badge badge-tampered">
          <AlertTriangle size={12} />
          TAMPERED
        </span>
      );
    case 'NOT_FOUND':
      return (
        <span className="badge badge-pending">
          <HelpCircle size={12} />
          NOT FOUND
        </span>
      );
    case 'PENDING':
    default:
      return (
        <span className="badge badge-pending">
          <Clock size={12} />
          {status}
        </span>
      );
  }
};
