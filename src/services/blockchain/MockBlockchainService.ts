import { IBlockchainService, MintCredentialParams, NetworkDetails } from './IBlockchainService';
import { SoulboundToken } from '../../types';
import { metadataStorage } from '../storage/metadataStorage';

export class MockBlockchainService implements IBlockchainService {
  private static readonly MOCK_CONTRACT = '0x71C849B2e901aF92bd12C118A4E2019bVVAULT';
  private static readonly NETWORK_NAME = 'VeriVault Security Testnet (Mock)';

  async mintCredential(params: MintCredentialParams): Promise<SoulboundToken> {
    const credentials = metadataStorage.getCredentials();
    
    // Generate sequential Token ID
    const count = credentials.length + 42; // Offset for realistic ID numbers
    const tokenId = `SBT-${String(count).padStart(6, '0')}`;
    
    // Random mock transaction hash
    const randomHex = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16).toUpperCase()).join('');
    const transactionId = `TX-${randomHex}`;
    const blockNumber = `#${18400 + count}`;

    const newCredential: SoulboundToken = {
      tokenId,
      transactionId,
      contractAddress: MockBlockchainService.MOCK_CONTRACT,
      documentId: params.documentId,
      versionId: params.versionId,
      ownerId: params.ownerId,
      ownerName: params.ownerName || 'Verified Beneficiary',
      documentType: params.documentType,
      documentTitle: params.documentTitle,
      documentHash: params.documentHash,
      issuerId: params.issuerId,
      issuerName: params.issuerName,
      issuerOrganization: params.issuerOrganization,
      issuedAt: new Date().toISOString(),
      status: 'ACTIVE',
      blockNumber,
      transferable: false
    };

    credentials.unshift(newCredential);
    metadataStorage.setCredentials(credentials);

    return newCredential;
  }

  async revokeCredential(tokenId: string, reason: string, revokedBy: string): Promise<SoulboundToken> {
    const credentials = metadataStorage.getCredentials();
    const index = credentials.findIndex(c => c.tokenId === tokenId);

    if (index === -1) {
      throw new Error(`Credential ${tokenId} not found on Mock Blockchain.`);
    }

    const updatedToken: SoulboundToken = {
      ...credentials[index],
      status: 'REVOKED',
      revokedAt: new Date().toISOString(),
      revocationReason: reason,
      revokedBy: revokedBy
    };

    credentials[index] = updatedToken;
    metadataStorage.setCredentials(credentials);

    return updatedToken;
  }

  async getCredential(tokenId: string): Promise<SoulboundToken | null> {
    const credentials = metadataStorage.getCredentials();
    return credentials.find(c => c.tokenId === tokenId) || null;
  }

  async getAllCredentials(): Promise<SoulboundToken[]> {
    return metadataStorage.getCredentials();
  }

  async isRevoked(tokenId: string): Promise<boolean> {
    const cred = await this.getCredential(tokenId);
    return cred ? cred.status === 'REVOKED' : false;
  }

  async getNetworkDetails(): Promise<NetworkDetails> {
    return {
      network: MockBlockchainService.NETWORK_NAME,
      contractAddress: MockBlockchainService.MOCK_CONTRACT,
      blockHeight: '#18492',
      chainStatus: 'SYNCHRONIZED'
    };
  }
}

export const mockBlockchainService = new MockBlockchainService();
