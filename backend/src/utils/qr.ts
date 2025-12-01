import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';

export const generateQRCode = async (): Promise<{ qrCode: string; qrCodeImage: string }> => {
  // Generate unique QR code string (UUID-based)
  const qrCode = `PKG-${uuidv4()}`;
  
  // Generate QR code image as base64 data URL
  const qrCodeImage = await QRCode.toDataURL(qrCode, {
    errorCorrectionLevel: 'M',
    type: 'image/png',
    quality: 0.92,
    margin: 1,
    width: 300,
  });

  return { qrCode, qrCodeImage };
};

