import { SoulboundToken, DocumentType } from '../../types';

export interface MintCredentialParams {
  documentId: string;
  versionId: string;
  ownerId: string;
  ownerName?: string;
  documentType: DocumentType;
  documentTitle: string;
  documentHash: string;
  issuerId: string;
  issuerName: string;
  issuerOrganization: string;
}

export interface NetworkDetails {
  network: string;
  contractAddress: string;
  blockHeight: string;
  chainStatus: 'CONNECTED' | 'SYNCHRONIZED';
}

export interface IBlockchainService {
  mintCredential(params: MintCredentialParams): Promise<SoulboundToken>;
  revokeCredential(tokenId: string, reason: string, revokedBy: string): Promise<SoulboundToken>;
  getCredential(tokenId: string): Promise<SoulboundToken | null>;
  getAllCredentials(): Promise<SoulboundToken[]>;
  isRevoked(tokenId: string): Promise<boolean>;
  getNetworkDetails(): Promise<NetworkDetails>;
}
