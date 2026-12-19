import QRCode from 'qrcode';

export interface BrandedQrCardOptions {
  /** URL đầy đủ nhúng trong mã QR (luôn trỏ về https://www.vingkemp.id.vn) */
  url: string;
  /** Mã ngắn in hoa hiển thị nổi bật trên ảnh (ví dụ: A7K9M2) */
  displayCode: string;
  /** Dòng tiêu đề nhỏ phía trên mã QR */
  subtitle?: string;
  /** Dòng gợi ý phía dưới mã code */
  footerHint?: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Tạo ảnh PNG thẻ QR kèm mã ngắn in hoa để người nhận có thể quét QR hoặc nhập mã thủ công.
 */
export async function generateBrandedQrCardDataUrl({
  url,
  displayCode,
  subtitle = 'Bao lì xì lời chúc Xuân Đinh Mùi 2027',
  footerHint = 'Quét mã QR hoặc nhập mã tại www.vingkemp.id.vn',
}: BrandedQrCardOptions): Promise<string> {
  const upperCode = displayCode.trim().toUpperCase();

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, {
    width: 460,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#6E1423',
      light: '#FFFFFF',
    },
  });

  const width = 720;
  const height = 940;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return qrCanvas.toDataURL('image/png');
  }

  // Deep burgundy outer frame
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#7D1627');
  bgGrad.addColorStop(1, '#4A0C16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Outer double gold border
  drawRoundedRect(ctx, 22, 22, width - 44, height - 44, 34);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.stroke();

  drawRoundedRect(ctx, 34, 34, width - 68, height - 68, 26);
  ctx.strokeStyle = 'rgba(245, 222, 147, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header brand title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F7DF9B';
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  ctx.fillText('MyOrion', width / 2, 102);

  ctx.fillStyle = 'rgba(255, 246, 229, 0.9)';
  ctx.font = '500 20px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(subtitle, width / 2, 138);

  // Warm ivory inner panel
  drawRoundedRect(ctx, 64, 174, width - 128, 668, 28);
  const cardGrad = ctx.createLinearGradient(0, 174, 0, 842);
  cardGrad.addColorStop(0, '#FFFDF8');
  cardGrad.addColorStop(1, '#F6E9D2');
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Crisp QR code container
  const qrSize = 460;
  const qrX = (width - qrSize) / 2;
  const qrY = 216;
  drawRoundedRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  // Label above code
  ctx.fillStyle = '#6E1423';
  ctx.font = '600 18px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText('MÃ NHẬP MỞ BAO LÌ XÌ', width / 2, 728);

  // High-contrast uppercase code box (scales neatly if legacy long token)
  const isLongCode = upperCode.length > 10;
  const codeBoxW = isLongCode ? width - 176 : 380;
  const codeBoxH = 74;
  const codeBoxX = (width - codeBoxW) / 2;
  const codeBoxY = 744;
  drawRoundedRect(ctx, codeBoxX, codeBoxY, codeBoxW, codeBoxH, 16);
  ctx.fillStyle = '#6E1423';
  ctx.fill();
  ctx.strokeStyle = '#E8CA68';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Space out short 6-char codes cleanly for instant readability
  const spacedText = upperCode.length === 6 ? upperCode.split('').join(' ') : upperCode;
  ctx.fillStyle = '#FDE8A2';
  ctx.font = isLongCode
    ? '700 22px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
    : '700 42px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.fillText(spacedText, width / 2, codeBoxY + (isLongCode ? 45 : 51));

  // Footer instructions
  ctx.fillStyle = '#FFF6E5';
  ctx.font = '500 19px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(footerHint, width / 2, 888);

  return canvas.toDataURL('image/png');
}
