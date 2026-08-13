export const cryptoService = {
  async calculateSHA256(buffer: ArrayBuffer): Promise<string> {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  },

  async calculateFileSHA256(file: File): Promise<string> {
    const buffer = await file.arrayBuffer();
    return this.calculateSHA256(buffer);
  },

  truncateHash(hash: string, startChars: number = 8, endChars: number = 8): string {
    if (!hash || hash.length <= startChars + endChars) return hash;
    return `${hash.substring(0, startChars)}...${hash.substring(hash.length - endChars)}`;
  }
};
