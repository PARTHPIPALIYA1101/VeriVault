export type UserRole = 'ADMIN' | 'USER';

export type DocumentType =
  | 'Property Agreement'
  | 'Legal Contract'
  | 'Certificate'
  | 'Identity Document'
  | 'Court Document'
  | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
}

export interface DocumentVersion {
  id: string;
  documentId: string;
  versionNumber: number;
  fileName: string;
  fileSize: number;
  mimeType: string;
  sha256Hash: string;
  mintedTokenId?: string;
  createdAt: string;
  isTampered?: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  type: DocumentType;
  ownerId: string;
  ownerName: string;
  description: string;
  currentVersionId: string;
  versions: DocumentVersion[];
  createdAt: string;
  updatedAt: string;
}

export type CredentialStatus = 'PENDING' | 'ACTIVE' | 'REVOKED';

export interface SoulboundToken {
  tokenId: string; // e.g., "SBT-000042"
  transactionId: string; // e.g., "TX-8F3A92BD"
  contractAddress: string; // e.g., "0x71C849B2...VVAULT"
  documentId: string;
  versionId: string;
  ownerId: string;
  ownerName?: string;
  documentType: DocumentType;
  documentTitle: string;
  documentHash: string;
  issuerId: string;
  issuerName: string; // e.g., "VeriVault Authority"
  issuerOrganization: string; // e.g., "VeriVault Legal Systems"
  issuedAt: string;
  status: CredentialStatus;
  revokedAt?: string;
  revocationReason?: string;
  revokedBy?: string;
  blockNumber: string; // e.g., "#18429"
  transferable: false;
}

export type VerificationOutcome = 'VERIFIED' | 'REVOKED' | 'TAMPERED' | 'NOT_FOUND';

export interface VerificationRecord {
  id: string;
  tokenId: string;
  timestamp: string;
  result: VerificationOutcome;
  documentHash?: string;
  actualHash?: string;
  userAgent: string;
  scannedVia: 'QR Scan' | 'Direct Link' | 'Manual Lookup';
}

export interface PublicVerificationDetails {
  outcome: VerificationOutcome;
  tokenId: string;
  documentType?: DocumentType;
  documentTitle?: string;
  ownerId?: string;
  ownerName?: string;
  registeredHash?: string;
  currentHash?: string;
  issuerName?: string;
  issuerOrganization?: string;
  issuedAt?: string;
  status?: CredentialStatus;
  revokedAt?: string;
  revocationReason?: string;
  revokedBy?: string;
  blockNumber?: string;
  transactionId?: string;
  contractAddress?: string;
}
