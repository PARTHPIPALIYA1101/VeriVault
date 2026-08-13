import { DocumentItem, SoulboundToken, VerificationRecord, User } from '../../types';

const STORAGE_KEYS = {
  DOCUMENTS: 'verivault_docs_v1',
  CREDENTIALS: 'verivault_credentials_v1',
  VERIFICATIONS: 'verivault_verifications_v1',
  CURRENT_USER: 'verivault_session_user_v1',
  SEED_VERSION: 'verivault_seed_version_v1'
};

export const metadataStorage = {
  getDocuments(): DocumentItem[] {
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    return data ? JSON.parse(data) : [];
  },

  setDocuments(docs: DocumentItem[]): void {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
  },

  getCredentials(): SoulboundToken[] {
    const data = localStorage.getItem(STORAGE_KEYS.CREDENTIALS);
    return data ? JSON.parse(data) : [];
  },

  setCredentials(tokens: SoulboundToken[]): void {
    localStorage.setItem(STORAGE_KEYS.CREDENTIALS, JSON.stringify(tokens));
  },

  getVerifications(): VerificationRecord[] {
    const data = localStorage.getItem(STORAGE_KEYS.VERIFICATIONS);
    return data ? JSON.parse(data) : [];
  },

  setVerifications(records: VerificationRecord[]): void {
    localStorage.setItem(STORAGE_KEYS.VERIFICATIONS, JSON.stringify(records));
  },

  addVerification(record: VerificationRecord): void {
    const list = this.getVerifications();
    list.unshift(record);
    this.setVerifications(list);
  },

  getCurrentUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  },

  setCurrentUser(user: User | null): void {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  clearAllMetadata(): void {
    localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
    localStorage.removeItem(STORAGE_KEYS.CREDENTIALS);
    localStorage.removeItem(STORAGE_KEYS.VERIFICATIONS);
  }
};
