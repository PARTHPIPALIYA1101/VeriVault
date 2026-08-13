import QRCode from 'qrcode';
import { SoulboundToken } from '../types';

export const nftService = {
  getVerificationUrl(tokenId: string): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://verivault.demo';
    return `${origin}/verify/${tokenId}`;
  },

  async generateQRCodeDataUrl(tokenId: string): Promise<string> {
    const url = this.getVerificationUrl(tokenId);
    try {
      const qrDataUrl = await QRCode.toDataURL(url, {
        errorCorrectionLevel: 'H',
        margin: 1,
        width: 220,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      });
      return qrDataUrl;
    } catch (err) {
      console.error('Error generating QR code:', err);
      return '';
    }
  },

  async generateNFTArtworkCanvas(credential: SoulboundToken): Promise<string> {
    const qrDataUrl = await this.generateQRCodeDataUrl(credential.tokenId);
    
    // Create canvas for Formal Digital Credential Certificate
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Clean white certificate background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 1000);

    // 1px Subtle Outer Border
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 752, 952);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(32, 32, 736, 936);

    // Top Header Band - Deep Navy
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(48, 48, 704, 110);

    // Branding Title: VERIVAULT
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Inter", sans-serif';
    ctx.fillText('VERIVAULT', 76, 96);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px "Inter", sans-serif';
    ctx.fillText('OFFICIAL LEGAL DOCUMENT CREDENTIAL RECORD', 76, 122);

    // Status Badge
    const isRevoked = credential.status === 'REVOKED';
    ctx.fillStyle = isRevoked ? '#fef2f2' : '#f0fdf4';
    ctx.strokeStyle = isRevoked ? '#b91c1c' : '#15803d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(580, 82, 140, 38, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isRevoked ? '#b91c1c' : '#15803d';
    ctx.font = 'bold 13px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isRevoked ? 'REVOKED' : '✓ VERIFIED', 650, 106);
    ctx.textAlign = 'left';

    // Document Information Box
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(48, 180, 704, 380);
    ctx.strokeStyle = '#e2e8f0';
    ctx.strokeRect(48, 180, 704, 380);

    // Label: DOCUMENT TITLE
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('DOCUMENT TITLE', 76, 220);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 22px "Inter", sans-serif';
    ctx.fillText(credential.documentTitle, 76, 252);

    // Label: DOCUMENT TYPE
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('DOCUMENT TYPE', 76, 300);

    ctx.fillStyle = '#334155';
    ctx.font = '600 15px "Inter", sans-serif';
    ctx.fillText(credential.documentType, 76, 326);

    // Label: CREDENTIAL TOKEN ID
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('SOULBOUND CREDENTIAL ID', 450, 300);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText(credential.tokenId, 450, 326);

    // Label: REGISTERED SHA-256 HASH
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('REGISTERED SHA-256 CRYPTOGRAPHIC HASH', 76, 375);

    ctx.fillStyle = '#0f172a';
    ctx.font = '13px "JetBrains Mono", monospace';
    const hashTrunc = `${credential.documentHash.substring(0, 24)}...${credential.documentHash.substring(credential.documentHash.length - 20)}`;
    ctx.fillText(hashTrunc, 76, 402);

    // Label: ISSUED TO (OWNER)
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('ISSUED TO (DOCUMENT OWNER)', 450, 375);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 15px "Inter", sans-serif';
    ctx.fillText(credential.ownerName || 'Verified Beneficiary', 450, 402);

    // Label: ISSUING AUTHORITY
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('ISSUING AUTHORITY', 76, 450);

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 15px "Inter", sans-serif';
    ctx.fillText(credential.issuerName, 76, 475);
    ctx.fillStyle = '#64748b';
    ctx.font = '13px "Inter", sans-serif';
    ctx.fillText(credential.issuerOrganization, 76, 496);

    // Label: DATE OF ISSUANCE
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 11px "Inter", sans-serif';
    ctx.fillText('DATE OF ISSUANCE', 450, 450);

    ctx.fillStyle = '#0f172a';
    ctx.font = '600 15px "Inter", sans-serif';
    const formattedDate = new Date(credential.issuedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    ctx.fillText(formattedDate, 450, 475);

    // QR Code Container Area
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(290, 590, 220, 220);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(290, 590, 220, 220);

    if (qrDataUrl) {
      await new Promise<void>((resolve) => {
        const qrImg = new Image();
        qrImg.onload = () => {
          ctx.drawImage(qrImg, 300, 600, 200, 200);
          resolve();
        };
        qrImg.src = qrDataUrl;
      });
    }

    // QR Scan Text
    ctx.fillStyle = '#64748b';
    ctx.font = '500 13px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN QR CODE TO VERIFY DOCUMENT AUTHENTICITY', 400, 840);

    // Footer Divider
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(48, 880);
    ctx.lineTo(752, 880);
    ctx.stroke();

    // Footer Mock Blockchain Metadata
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(`BLOCKCHAIN TX: ${credential.transactionId} | BLOCK: ${credential.blockNumber}`, 400, 915);
    ctx.fillText(`CONTRACT: ${credential.contractAddress.substring(0, 32)}...`, 400, 935);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  }
};
