export interface IFileStorage {
  saveFilePayload(versionId: string, payload: ArrayBuffer): Promise<void>;
  getFilePayload(versionId: string): Promise<ArrayBuffer | null>;
  deleteFilePayload(versionId: string): Promise<void>;
  clearAllFiles(): Promise<void>;
}
