import { DocumentItem, DocumentVersion, DocumentType } from '../types';
import { metadataStorage } from './storage/metadataStorage';
import { indexedDBStorage } from './storage/IndexedDBFileStorage';
import { cryptoService } from './cryptoService';

export const documentService = {
  getAllDocuments(): DocumentItem[] {
    return metadataStorage.getDocuments();
  },

  getDocumentById(id: string): DocumentItem | null {
    const docs = metadataStorage.getDocuments();
    return docs.find(d => d.id === id) || null;
  },

  getDocumentsByOwner(ownerId: string): DocumentItem[] {
    const docs = metadataStorage.getDocuments();
    return docs.filter(d => d.ownerId === ownerId);
  },

  async getVersionFilePayload(versionId: string): Promise<ArrayBuffer | null> {
    return indexedDBStorage.getFilePayload(versionId);
  },

  async uploadDocument(params: {
    title: string;
    type: DocumentType;
    ownerId: string;
    ownerName: string;
    description: string;
    file: File;
  }): Promise<DocumentItem> {
    const docs = metadataStorage.getDocuments();
    const docId = `DOC-${String(docs.length + 101).padStart(4, '0')}`;
    const versionId = `VER-${docId}-v1`;

    const arrayBuffer = await params.file.arrayBuffer();
    const sha256Hash = await cryptoService.calculateSHA256(arrayBuffer);

    // Save binary payload to IndexedDB
    await indexedDBStorage.saveFilePayload(versionId, arrayBuffer);

    const initialVersion: DocumentVersion = {
      id: versionId,
      documentId: docId,
      versionNumber: 1,
      fileName: params.file.name,
      fileSize: params.file.size,
      mimeType: params.file.type || 'application/pdf',
      sha256Hash,
      createdAt: new Date().toISOString()
    };

    const newDoc: DocumentItem = {
      id: docId,
      title: params.title,
      type: params.type,
      ownerId: params.ownerId,
      ownerName: params.ownerName,
      description: params.description,
      currentVersionId: versionId,
      versions: [initialVersion],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    docs.unshift(newDoc);
    metadataStorage.setDocuments(docs);
    return newDoc;
  },

  async addDocumentVersion(documentId: string, file: File): Promise<DocumentVersion> {
    const docs = metadataStorage.getDocuments();
    const docIndex = docs.findIndex(d => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found');

    const doc = docs[docIndex];
    const newVerNum = doc.versions.length + 1;
    const versionId = `VER-${documentId}-v${newVerNum}`;

    const arrayBuffer = await file.arrayBuffer();
    const sha256Hash = await cryptoService.calculateSHA256(arrayBuffer);

    await indexedDBStorage.saveFilePayload(versionId, arrayBuffer);

    const newVersion: DocumentVersion = {
      id: versionId,
      documentId,
      versionNumber: newVerNum,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || 'application/pdf',
      sha256Hash,
      createdAt: new Date().toISOString()
    };

    doc.versions.push(newVersion);
    doc.currentVersionId = versionId;
    doc.updatedAt = new Date().toISOString();

    docs[docIndex] = doc;
    metadataStorage.setDocuments(docs);

    return newVersion;
  },

  async simulateTamper(documentId: string, versionId: string): Promise<string> {
    const docs = metadataStorage.getDocuments();
    const docIndex = docs.findIndex(d => d.id === documentId);
    if (docIndex === -1) throw new Error('Document not found');

    const doc = docs[docIndex];
    const verIndex = doc.versions.findIndex(v => v.id === versionId);
    if (verIndex === -1) throw new Error('Version not found');

    const originalBuffer = await indexedDBStorage.getFilePayload(versionId);
    let bufferToModify: Uint8Array;

    if (originalBuffer && originalBuffer.byteLength > 0) {
      const origArray = new Uint8Array(originalBuffer);
      bufferToModify = new Uint8Array(origArray.length + 8);
      bufferToModify.set(origArray);
      // Append tamper signature bytes: "TAMPERED"
      bufferToModify.set([0x54, 0x41, 0x4D, 0x50, 0x45, 0x52, 0x45, 0x44], origArray.length);
    } else {
      // Create a dummy modified byte array
      const textEncoder = new TextEncoder();
      bufferToModify = textEncoder.encode(`MODIFIED_DOCUMENT_CONTENT_${Date.now()}`);
    }

    const modifiedBuffer = bufferToModify.buffer.slice(0) as ArrayBuffer;

    // Save modified bytes back into IndexedDB
    await indexedDBStorage.saveFilePayload(versionId, modifiedBuffer);

    // Compute modified hash
    const modifiedHash = await cryptoService.calculateSHA256(modifiedBuffer);

    doc.versions[verIndex].isTampered = true;
    docs[docIndex] = doc;
    metadataStorage.setDocuments(docs);

    return modifiedHash;
  },

  async restoreFilePayload(versionId: string, sampleContent: string): Promise<string> {
    const encoder = new TextEncoder();
    const cleanBuffer = encoder.encode(sampleContent).buffer;
    await indexedDBStorage.saveFilePayload(versionId, cleanBuffer);
    const restoredHash = await cryptoService.calculateSHA256(cleanBuffer);

    const docs = metadataStorage.getDocuments();
    for (const doc of docs) {
      const ver = doc.versions.find(v => v.id === versionId);
      if (ver) {
        ver.isTampered = false;
        ver.sha256Hash = restoredHash;
      }
    }
    metadataStorage.setDocuments(docs);
    return restoredHash;
  }
};
