import QRCode from 'qrcode';
import { SITE_META } from '../data/guideData';
import type { MarketListing } from '../types/market';
import { assetUrl } from './assetUrl';

export function buildItemShareUrl(itemId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? `${window.location.origin}${import.meta.env.BASE_URL}`
      : SITE_META.siteUrl;
  const cleanOrigin = origin.endsWith('/') ? origin : `${origin}/`;
  return `${cleanOrigin}#/market?item=${encodeURIComponent(itemId)}`;
}

export function buildWechatCopyText(item: MarketListing): string {
  const typeTag = item.type === 'buy' ? '校内求购' : item.graduationRush ? '毕业急出' : '闲置出售';
  const priceText =
    item.price === 0
      ? item.type === 'buy'
        ? '预算面议'
        : '免费赠送'
      : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}${item.negotiable ? '（可小刀）' : ''}`;
  const url = buildItemShareUrl(item.id);
  return [
    `【乌大校园二手｜${typeTag}】${item.title}`,
    `价格：${priceText} ｜ 成色：${item.condition}`,
    `位置：${item.location} ｜ 分类：${item.category}`,
    item.description ? `说明：${item.description.slice(0, 90)}` : '',
    `详情与联系方式：${url}`,
  ]
    .filter(Boolean)
    .join('\n');
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): number {
  const chars = Array.from(text);
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i += 1) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      linesDrawn += 1;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = chars[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function generateSharePosterDataUrl(item: MarketListing): Promise<string> {
  const width = 760;
  const height = 980;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建海报画布');

  // Pure-White Lookbook Studio Canvas
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Crisp top hairline accent
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, width, 5);

  // Header metadata
  ctx.fillStyle = '#7a7a76';
  ctx.font = '600 16px ui-monospace, SFMono-Regular, system-ui, sans-serif';
  ctx.fillText('NCWU × UrFU · YEKATERINBURG CAMPUS SHOWROOM', 48, 56);

  // Image frame
  const imgX = 48;
  const imgY = 82;
  const imgW = width - 96;
  const imgH = 390;

  ctx.fillStyle = '#fafafa';
  ctx.fillRect(imgX, imgY, imgW, imgH);
  ctx.strokeStyle = 'rgba(17,17,17,0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(imgX, imgY, imgW, imgH);

  const imageSrc =
    item.images.length > 0
      ? item.images[0]
      : item.studioThumb
        ? assetUrl(item.studioThumb)
        : null;
  const isStudioCutout = item.images.length === 0 && Boolean(item.studioThumb);

  if (imageSrc) {
    try {
      const loadedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('img fail'));
        el.src = imageSrc;
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(imgX, imgY, imgW, imgH);
      ctx.clip();
      if (isStudioCutout) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(imgX, imgY, imgW, imgH);
        const scale = Math.min((imgW - 40) / loadedImg.width, (imgH - 40) / loadedImg.height);
        const dw = loadedImg.width * scale;
        const dh = loadedImg.height * scale;
        ctx.drawImage(loadedImg, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      } else {
        const scale = Math.max(imgW / loadedImg.width, imgH / loadedImg.height);
        const dw = loadedImg.width * scale;
        const dh = loadedImg.height * scale;
        ctx.drawImage(loadedImg, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      }
      ctx.restore();
    } catch {
      ctx.fillStyle = '#5a5a58';
      ctx.font = '600 28px system-ui, "PingFang SC", sans-serif';
      ctx.fillText(item.category, imgX + 36, imgY + imgH / 2);
    }
  } else {
    ctx.fillStyle = '#7a7a76';
    ctx.font = '600 17px ui-monospace, monospace';
    ctx.fillText(
      item.type === 'buy' ? 'WANT TO BUY · 校内求购' : 'CAMPUS ITEM · 校内闲置',
      imgX + 40,
      imgY + 150,
    );
    ctx.fillStyle = '#111111';
    ctx.font = '600 44px system-ui, "PingFang SC", "Microsoft YaHei UI", sans-serif';
    wrapText(ctx, item.category, imgX + 40, imgY + 220, imgW - 80, 56, 2);
  }

  // Type & Price
  const typeText = item.type === 'buy' ? '校内求购' : item.graduationRush ? '毕业急出' : '在售闲置';
  ctx.fillStyle = '#111111';
  ctx.fillRect(48, 504, 114, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 16px system-ui, "PingFang SC", sans-serif';
  ctx.fillText(typeText, 72, 527);

  const priceLabel =
    item.price === 0
      ? item.type === 'buy'
        ? '预算面议'
        : '免费送'
      : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}`;
  ctx.fillStyle = '#111111';
  ctx.font = '700 40px ui-monospace, SFMono-Regular, system-ui, sans-serif';
  ctx.fillText(priceLabel, 182, 534);

  // Title
  ctx.fillStyle = '#111111';
  ctx.font = '600 30px system-ui, "PingFang SC", "Microsoft YaHei UI", sans-serif';
  const nextY = wrapText(ctx, item.title, 48, 594, width - 96, 42, 2);

  // Meta
  ctx.fillStyle = '#5a5a58';
  ctx.font = '500 19px system-ui, "PingFang SC", "Microsoft YaHei UI", sans-serif';
  ctx.fillText(`位置：${item.location}  ·  成色：${item.condition}`, 48, nextY + 12);

  ctx.fillStyle = '#5a5a58';
  ctx.font = '400 19px system-ui, "PingFang SC", "Microsoft YaHei UI", sans-serif';
  wrapText(ctx, item.description || '支持校内线下面交验货。', 48, nextY + 54, width - 96, 28, 2);

  // Hairline Footer + QR
  const footerY = 790;
  ctx.strokeStyle = 'rgba(17,17,17,0.12)';
  ctx.beginPath();
  ctx.moveTo(48, footerY);
  ctx.lineTo(width - 48, footerY);
  ctx.stroke();

  const shareUrl = buildItemShareUrl(item.id);
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 118,
    margin: 1,
    color: { dark: '#111111', light: '#ffffff' },
  });
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('qr fail'));
    el.src = qrDataUrl;
  });
  ctx.drawImage(qrImg, 48, footerY + 24, 118, 118);

  ctx.fillStyle = '#111110';
  ctx.font = '600 22px system-ui, "PingFang SC", sans-serif';
  ctx.fillText('扫码查看详情与联系方式', 190, footerY + 62);
  ctx.fillStyle = '#52514c';
  ctx.font = '400 16px system-ui, "PingFang SC", sans-serif';
  ctx.fillText('仅限乌大校内线下面交 · 严禁私下换汇', 190, footerY + 96);
  ctx.fillStyle = '#82807a';
  ctx.font = '500 15px ui-monospace, monospace';
  ctx.fillText('yaro944.github.io/lz', 190, footerY + 128);

  return canvas.toDataURL('image/png');
}
