import { PublicVerificationDetails, VerificationRecord, VerificationOutcome } from '../types';
import { credentialService } from './credentialService';
import { documentService } from './documentService';
import { cryptoService } from './cryptoService';
import { metadataStorage } from './storage/metadataStorage';

export const verificationService = {
  async verifyToken(
    tokenId: string,
    scannedVia: 'QR Scan' | 'Direct Link' | 'Manual Lookup' = 'Direct Link'
  ): Promise<PublicVerificationDetails> {
    const credential = await credentialService.getCredential(tokenId);

    // 1. Priority 1: TOKEN NOT FOUND
    if (!credential) {
      const detail: PublicVerificationDetails = {
        outcome: 'NOT_FOUND',
        tokenId
      };
      this.logVerificationRecord(tokenId, 'NOT_FOUND', undefined, undefined, scannedVia);
      return detail;
    }

    // 2. Priority 2: CREDENTIAL REVOKED
    if (credential.status === 'REVOKED') {
      const detail: PublicVerificationDetails = {
        outcome: 'REVOKED',
        tokenId: credential.tokenId,
        documentType: credential.documentType,
        documentTitle: credential.documentTitle,
        ownerId: credential.ownerId,
        ownerName: credential.ownerName,
        registeredHash: credential.documentHash,
        issuerName: credential.issuerName,
        issuerOrganization: credential.issuerOrganization,
        issuedAt: credential.issuedAt,
        status: credential.status,
        revokedAt: credential.revokedAt,
        revocationReason: credential.revocationReason,
        revokedBy: credential.revokedBy,
        blockNumber: credential.blockNumber,
        transactionId: credential.transactionId,
        contractAddress: credential.contractAddress
      };
      this.logVerificationRecord(tokenId, 'REVOKED', credential.documentHash, undefined, scannedVia);
      return detail;
    }

    // Retrieve underlying document version file payload from IndexedDB
    const fileBuffer = await documentService.getVersionFilePayload(credential.versionId);
    let currentHash = credential.documentHash;

    if (fileBuffer) {
      currentHash = await cryptoService.calculateSHA256(fileBuffer);
    }

    // Check if document was tampered or modified
    const isHashMatched = currentHash === credential.documentHash;

    // 3. Priority 3: DOCUMENT TAMPERED
    if (!isHashMatched) {
      const detail: PublicVerificationDetails = {
        outcome: 'TAMPERED',
        tokenId: credential.tokenId,
        documentType: credential.documentType,
        documentTitle: credential.documentTitle,
        ownerId: credential.ownerId,
        ownerName: credential.ownerName,
        registeredHash: credential.documentHash,
        currentHash,
        issuerName: credential.issuerName,
        issuerOrganization: credential.issuerOrganization,
        issuedAt: credential.issuedAt,
        status: credential.status,
        blockNumber: credential.blockNumber,
        transactionId: credential.transactionId,
        contractAddress: credential.contractAddress
      };
      this.logVerificationRecord(tokenId, 'TAMPERED', credential.documentHash, currentHash, scannedVia);
      return detail;
    }

    // 4. Priority 4: DOCUMENT VERIFIED
    const detail: PublicVerificationDetails = {
      outcome: 'VERIFIED',
      tokenId: credential.tokenId,
      documentType: credential.documentType,
      documentTitle: credential.documentTitle,
      ownerId: credential.ownerId,
      ownerName: credential.ownerName,
      registeredHash: credential.documentHash,
      currentHash,
      issuerName: credential.issuerName,
      issuerOrganization: credential.issuerOrganization,
      issuedAt: credential.issuedAt,
      status: credential.status,
      blockNumber: credential.blockNumber,
      transactionId: credential.transactionId,
      contractAddress: credential.contractAddress
    };

    this.logVerificationRecord(tokenId, 'VERIFIED', credential.documentHash, currentHash, scannedVia);
    return detail;
  },

  logVerificationRecord(
    tokenId: string,
    result: VerificationOutcome,
    documentHash?: string,
    actualHash?: string,
    scannedVia: 'QR Scan' | 'Direct Link' | 'Manual Lookup' = 'Direct Link'
  ): void {
    const record: VerificationRecord = {
      id: `VER-LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      tokenId,
      timestamp: new Date().toISOString(),
      result,
      documentHash,
      actualHash,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'VeriVault Client',
      scannedVia
    };
    metadataStorage.addVerification(record);
  },

  getAllVerifications(): VerificationRecord[] {
    return metadataStorage.getVerifications();
  }
};
