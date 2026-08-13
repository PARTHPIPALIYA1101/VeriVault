import { IBlockchainService, MintCredentialParams, NetworkDetails } from './blockchain/IBlockchainService';
import { mockBlockchainService } from './blockchain/MockBlockchainService';
import { SoulboundToken } from '../types';

class CredentialService {
  private blockchainProvider: IBlockchainService;

  constructor(provider: IBlockchainService) {
    this.blockchainProvider = provider;
  }

  async mintCredential(params: MintCredentialParams): Promise<SoulboundToken> {
    return this.blockchainProvider.mintCredential(params);
  }

  async revokeCredential(tokenId: string, reason: string, revokedBy: string): Promise<SoulboundToken> {
    return this.blockchainProvider.revokeCredential(tokenId, reason, revokedBy);
  }

  async getCredential(tokenId: string): Promise<SoulboundToken | null> {
    return this.blockchainProvider.getCredential(tokenId);
  }

  async getAllCredentials(): Promise<SoulboundToken[]> {
    return this.blockchainProvider.getAllCredentials();
  }

  async isRevoked(tokenId: string): Promise<boolean> {
    return this.blockchainProvider.isRevoked(tokenId);
  }

  async getNetworkDetails(): Promise<NetworkDetails> {
    return this.blockchainProvider.getNetworkDetails();
  }
}

// Export singleton instance backed by MockBlockchainService (can be swapped for RealBlockchainService)
export const credentialService = new CredentialService(mockBlockchainService);
