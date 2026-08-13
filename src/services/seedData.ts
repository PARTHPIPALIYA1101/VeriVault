import { DocumentItem, DocumentType, SoulboundToken, VerificationRecord } from '../types';
import { metadataStorage } from './storage/metadataStorage';
import { indexedDBStorage } from './storage/IndexedDBFileStorage';
import { cryptoService } from './cryptoService';
import { DEMO_USERS } from './authService';

export const INITIAL_DOCUMENTS_SEED: {
  id: string;
  title: string;
  type: DocumentType;
  ownerId: string;
  ownerName: string;
  description: string;
  versionNumber: number;
  fileName: string;
  sampleContent: string;
  isTampered?: boolean;
}[] = [
  {
    id: 'DOC-0001',
    title: 'Property Purchase & Sale Agreement (Building B)',
    type: 'Property Agreement',
    ownerId: 'USER-002',
    ownerName: 'Parth Pipaliya (Client)',
    description: 'Bilateral deed for commercial real estate acquisition in Downtown Tech District.',
    versionNumber: 1,
    fileName: 'Property_Purchase_Agreement_v1.pdf',
    sampleContent: 'VERIVAULT MOCK DEED: PROPERTY PURCHASE AND SALE AGREEMENT BETWEEN PARTH PIPALIYA AND TECH REALTY CORP. PARCEL ID #99824-A. EXECUTED 2026.'
  },
  {
    id: 'DOC-0002',
    title: 'Employment Agreement — Senior Legal Counsel',
    type: 'Legal Contract',
    ownerId: 'USER-003',
    ownerName: 'Sarah Jenkins',
    description: 'Executive employment contract with non-disclosure and IP assignment terms.',
    versionNumber: 1,
    fileName: 'Employment_Agreement_Jenkins.pdf',
    sampleContent: 'VERIVAULT MOCK CONTRACT: EMPLOYMENT AGREEMENT FOR SENIOR LEGAL COUNSEL POSITION AT APEX LEGAL PARTNERS. EFFECTIVE AUGUST 2026.'
  },
  {
    id: 'DOC-0003',
    title: 'Intellectual Property Assignment Deed (Superseded)',
    type: 'Legal Contract',
    ownerId: 'USER-004',
    ownerName: 'Michael Chang',
    description: 'Proprietary technology assignment deed for patent suite.',
    versionNumber: 1,
    fileName: 'IP_Assignment_Deed_2025.pdf',
    sampleContent: 'VERIVAULT MOCK DEED: INTELLECTUAL PROPERTY ASSIGNMENT DEED BY MICHAEL CHANG TO CHANG ENTERPRISES INC.'
  },
  {
    id: 'DOC-0004',
    title: 'Commercial Lease Agreement — West Wing Suite 400',
    type: 'Property Agreement',
    ownerId: 'USER-002',
    ownerName: 'Parth Pipaliya (Client)',
    description: 'Tenancy agreement for corporate office space.',
    versionNumber: 1,
    fileName: 'Lease_Agreement_Suite400.pdf',
    sampleContent: 'VERIVAULT MOCK LEASE: COMMERCIAL LEASE AGREEMENT FOR WEST WING SUITE 400. RENTAL TERM 5 YEARS.',
    isTampered: true // Seeded as tampered for instant demonstration!
  },
  {
    id: 'DOC-0005',
    title: 'Board Resolution Certificate #2026-08',
    type: 'Certificate',
    ownerId: 'USER-003',
    ownerName: 'Sarah Jenkins',
    description: 'Unanimous written consent of directors authorizing debt facility.',
    versionNumber: 1,
    fileName: 'Board_Resolution_2026_08.pdf',
    sampleContent: 'VERIVAULT MOCK CERTIFICATE: BOARD RESOLUTION AUTHORIZING CORPORATE DEBT FINANCING FACILITY OF $10M USD.'
  },
  {
    id: 'DOC-0006',
    title: 'Court Order & Injunction Decree #CV-8849',
    type: 'Court Document',
    ownerId: 'USER-005',
    ownerName: 'Elena Rostova',
    description: 'High court interlocutory injunction ruling.',
    versionNumber: 1,
    fileName: 'Court_Injunction_Order_8849.pdf',
    sampleContent: 'VERIVAULT MOCK COURT DOCUMENT: HIGH COURT INJUNCTION DECREE REGARDING MARITIME BOUNDARY DISPUTE #CV-8849.'
  },
  {
    id: 'DOC-0007',
    title: 'Corporate Passport & Identity Verification Deed',
    type: 'Identity Document',
    ownerId: 'USER-004',
    ownerName: 'Michael Chang',
    description: 'Notarized identity document verification for international escrow.',
    versionNumber: 1,
    fileName: 'Corporate_Identity_Verification.pdf',
    sampleContent: 'VERIVAULT MOCK IDENTITY: NOTARIZED CORPORATE PASSPORT VERIFICATION FOR MICHAEL CHANG.'
  },
  {
    id: 'DOC-0008',
    title: 'Master Services Agreement & SLA',
    type: 'Legal Contract',
    ownerId: 'USER-005',
    ownerName: 'Elena Rostova',
    description: 'Enterprise level service level agreement and liabilities clause.',
    versionNumber: 1,
    fileName: 'Master_Services_Agreement_2026.pdf',
    sampleContent: 'VERIVAULT MOCK CONTRACT: MASTER SERVICES AGREEMENT AND 99.99% AVAILABILITY SLA GUARANTEE.'
  }
];

export async function seedApplicationData(forceReset: boolean = false): Promise<void> {
  const existingDocs = metadataStorage.getDocuments();
  if (existingDocs.length > 0 && !forceReset) {
    return; // Already initialized
  }

  // Clear previous IndexedDB and localStorage
  if (forceReset) {
    await indexedDBStorage.clearAllFiles();
    metadataStorage.clearAllMetadata();
  }

  const documents: DocumentItem[] = [];
  const credentials: SoulboundToken[] = [];
  const encoder = new TextEncoder();

  for (let i = 0; i < INITIAL_DOCUMENTS_SEED.length; i++) {
    const item = INITIAL_DOCUMENTS_SEED[i];
    const versionId = `VER-${item.id}-v1`;

    let fileContent = item.sampleContent;
    if (item.isTampered) {
      // Add tamper bytes signature for DOC-0004
      fileContent += ' [TAMPERED_EXTRA_UNAUTHORIZED_BYTES_ADDED_09823]';
    }

    const buffer = encoder.encode(fileContent).buffer;
    const computedHash = await cryptoService.calculateSHA256(buffer);

    // Save payload to IndexedDB
    await indexedDBStorage.saveFilePayload(versionId, buffer);

    // If tampered, the registered hash stored on minting was based on ORIGINAL untampered text:
    let registeredHash = computedHash;
    if (item.isTampered) {
      const origBuffer = encoder.encode(item.sampleContent).buffer;
      registeredHash = await cryptoService.calculateSHA256(origBuffer);
    }

    const versionObj = {
      id: versionId,
      documentId: item.id,
      versionNumber: item.versionNumber,
      fileName: item.fileName,
      fileSize: buffer.byteLength,
      mimeType: 'application/pdf',
      sha256Hash: registeredHash, // Credential references original hash
      createdAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
      isTampered: item.isTampered || false
    };

    const docObj: DocumentItem = {
      id: item.id,
      title: item.title,
      type: item.type,
      ownerId: item.ownerId,
      ownerName: item.ownerName,
      description: item.description,
      currentVersionId: versionId,
      versions: [versionObj],
      createdAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - (i + 1) * 86400000).toISOString()
    };

    documents.push(docObj);

    // Generate credentials for first 5 documents
    if (i === 0) {
      // DOC-0001 -> ACTIVE (SBT-000042)
      credentials.push({
        tokenId: 'SBT-000042',
        transactionId: 'TX-8F3A92BD',
        contractAddress: '0x71C849B2e901aF92bd12C118A4E2019bVVAULT',
        documentId: item.id,
        versionId: versionId,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        documentType: item.type,
        documentTitle: item.title,
        documentHash: registeredHash,
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems',
        issuedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        status: 'ACTIVE',
        blockNumber: '#18429',
        transferable: false
      });
    } else if (i === 1) {
      // DOC-0002 -> ACTIVE (SBT-000041)
      credentials.push({
        tokenId: 'SBT-000041',
        transactionId: 'TX-72B0491A',
        contractAddress: '0x71C849B2e901aF92bd12C118A4E2019bVVAULT',
        documentId: item.id,
        versionId: versionId,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        documentType: item.type,
        documentTitle: item.title,
        documentHash: registeredHash,
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems',
        issuedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
        status: 'ACTIVE',
        blockNumber: '#18425',
        transferable: false
      });
    } else if (i === 2) {
      // DOC-0003 -> REVOKED (SBT-000039)
      credentials.push({
        tokenId: 'SBT-000039',
        transactionId: 'TX-6A1054C8',
        contractAddress: '0x71C849B2e901aF92bd12C118A4E2019bVVAULT',
        documentId: item.id,
        versionId: versionId,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        documentType: item.type,
        documentTitle: item.title,
        documentHash: registeredHash,
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems',
        issuedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
        status: 'REVOKED',
        revokedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        revocationReason: 'Document superseded by Version 2 agreement deed.',
        revokedBy: 'Admin Authority (Parth Pipaliya)',
        blockNumber: '#18410',
        transferable: false
      });
    } else if (i === 3) {
      // DOC-0004 -> TAMPERED (SBT-000035)
      credentials.push({
        tokenId: 'SBT-000035',
        transactionId: 'TX-51B92004',
        contractAddress: '0x71C849B2e901aF92bd12C118A4E2019bVVAULT',
        documentId: item.id,
        versionId: versionId,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        documentType: item.type,
        documentTitle: item.title,
        documentHash: registeredHash, // Original untampered hash
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems',
        issuedAt: new Date(Date.now() - 15 * 86400000).toISOString(),
        status: 'ACTIVE', // Active credential, but file bytes were tampered!
        blockNumber: '#18398',
        transferable: false
      });
    } else if (i === 4) {
      // DOC-0005 -> ACTIVE (SBT-000045)
      credentials.push({
        tokenId: 'SBT-000045',
        transactionId: 'TX-99F128BA',
        contractAddress: '0x71C849B2e901aF92bd12C118A4E2019bVVAULT',
        documentId: item.id,
        versionId: versionId,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        documentType: item.type,
        documentTitle: item.title,
        documentHash: registeredHash,
        issuerId: 'USER-001',
        issuerName: 'VeriVault Authority',
        issuerOrganization: 'VeriVault Legal Systems',
        issuedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
        status: 'ACTIVE',
        blockNumber: '#18432',
        transferable: false
      });
    }
  }

  // Seed realistic Verification Log history
  const verificationLogs: VerificationRecord[] = [
    {
      id: 'LOG-101',
      tokenId: 'SBT-000042',
      timestamp: new Date(Date.now() - 2 * 60000).toISOString(),
      result: 'VERIFIED',
      documentHash: credentials[0].documentHash,
      actualHash: credentials[0].documentHash,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15',
      scannedVia: 'QR Scan'
    },
    {
      id: 'LOG-102',
      tokenId: 'SBT-000041',
      timestamp: new Date(Date.now() - 8 * 60000).toISOString(),
      result: 'VERIFIED',
      documentHash: credentials[1].documentHash,
      actualHash: credentials[1].documentHash,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/122.0.0.0',
      scannedVia: 'Direct Link'
    },
    {
      id: 'LOG-103',
      tokenId: 'SBT-000039',
      timestamp: new Date(Date.now() - 14 * 60000).toISOString(),
      result: 'REVOKED',
      documentHash: credentials[2].documentHash,
      actualHash: credentials[2].documentHash,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/122.0.0.0',
      scannedVia: 'QR Scan'
    },
    {
      id: 'LOG-104',
      tokenId: 'SBT-000035',
      timestamp: new Date(Date.now() - 21 * 60000).toISOString(),
      result: 'TAMPERED',
      documentHash: credentials[3].documentHash,
      actualHash: '72ac84b2e901af92bd12c118a4e2019b8f3a91c792bd4059a112849b2e901af9',
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Firefox/123.0',
      scannedVia: 'QR Scan'
    },
    {
      id: 'LOG-105',
      tokenId: 'SBT-999999',
      timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
      result: 'NOT_FOUND',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)',
      scannedVia: 'Manual Lookup'
    }
  ];

  metadataStorage.setDocuments(documents);
  metadataStorage.setCredentials(credentials);
  metadataStorage.setVerifications(verificationLogs);
  metadataStorage.setCurrentUser(DEMO_USERS[0]); // Default login as Admin
}
