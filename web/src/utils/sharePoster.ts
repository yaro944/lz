import QRCode from 'qrcode';
import { SITE_META } from '../data/guideData';
import type { MarketListing } from '../types/market';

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
      ? '免费赠送'
      : `${item.currency === 'RUB' ? '₽' : '¥'}${item.price}${item.negotiable ? '（可小刀）' : ''}`;
  const url = buildItemShareUrl(item.id);
  return [
    `【乌大校园二手｜${typeTag}】${item.title}`,
    `价格：${priceText} ｜ 成色：${item.condition}`,
    `位置：${item.location} ｜ 分类：${item.category}`,
    item.description ? `说明：${item.description.slice(0, 90)}` : '',
    `查看详情与联系方式：${url}`,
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

  // Background — Deep Ural Midnight card
  ctx.fillStyle = '#08101c';
  ctx.fillRect(0, 0, width, height);

  // Subtle top brand bar (NCWU blue + UrFU orange)
  ctx.fillStyle = '#0a66c2';
  ctx.fillRect(0, 0, width * 0.62, 10);
  ctx.fillStyle = '#ed5a32';
  ctx.fillRect(width * 0.62, 0, width * 0.38, 10);

  // Header
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('NCWU × UrFU · 乌拉尔联邦大学校园二手集市', 48, 56);

  // Image frame
  const imgX = 48;
  const imgY = 82;
  const imgW = width - 96;
  const imgH = 400;

  ctx.fillStyle = '#0f1b2d';
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgW, imgH, 24);
  ctx.fill();

  if (item.images.length > 0) {
    try {
      const loadedImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('img fail'));
        el.src = item.images[0];
      });
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(imgX, imgY, imgW, imgH, 24);
      ctx.clip();
      const scale = Math.max(imgW / loadedImg.width, imgH / loadedImg.height);
      const dw = loadedImg.width * scale;
      const dh = loadedImg.height * scale;
      ctx.drawImage(loadedImg, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      ctx.restore();
    } catch {
      // Fallback placeholder text inside image frame
      ctx.fillStyle = '#64748b';
      ctx.font = '700 28px system-ui, "PingFang SC", sans-serif';
      ctx.fillText(item.category, imgX + 36, imgY + imgH / 2);
    }
  } else {
    // Editorial typographic placeholder for photo-less or want-to-buy posts
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 24);
    ctx.stroke();

    ctx.fillStyle = item.type === 'buy' ? '#3693f5' : '#f2643b';
    ctx.font = '700 22px ui-monospace, monospace';
    ctx.fillText(item.type === 'buy' ? 'WANT TO BUY · 校内求购' : 'CAMPUS MARKET · 校园闲置', imgX + 42, imgY + 165);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 42px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    wrapText(ctx, item.title, imgX + 42, imgY + 230, imgW - 84, 54, 2);
  }

  // Badge pill
  const badgeText =
    item.type === 'buy' ? '校内求购' : item.graduationRush ? '毕业急出' : '在售闲置';
  ctx.fillStyle = item.type === 'buy' ? '#0a66c2' : '#ed5a32';
  ctx.beginPath();
  ctx.roundRect(48, 514, 118, 36, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px system-ui, "PingFang SC", sans-serif';
  ctx.fillText(badgeText, 71, 538);

  // Price
  const priceLabel =
    item.price === 0
      ? '免费送'
      : `${item.currency === 'RUB' ? '₽' : '¥'} ${item.price}`;
  ctx.fillStyle = '#f2643b';
  ctx.font = '800 42px ui-monospace, SFMono-Regular, system-ui, sans-serif';
  ctx.fillText(priceLabel, 184, 546);

  // Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 32px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  const nextY = wrapText(ctx, item.title, 48, 604, width - 96, 44, 2);

  // Meta pills
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(
    `位置：${item.location}   ·   成色：${item.condition}   ·   分类：${item.category}`,
    48,
    nextY + 14,
  );

  // Description snippet
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 20px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
  wrapText(ctx, item.description || '支持校内线下面交验货。', 48, nextY + 58, width - 96, 30, 2);

  // Bottom QR box
  const footerY = 788;
  ctx.fillStyle = '#0f1b2d';
  ctx.beginPath();
  ctx.roundRect(48, footerY, width - 96, 148, 20);
  ctx.fill();

  const shareUrl = buildItemShareUrl(item.id);
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 118,
    margin: 1,
    color: { dark: '#08101c', light: '#ffffff' },
  });
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('qr load fail'));
    el.src = qrDataUrl;
  });
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(68, footerY + 15, 118, 118, 12);
  ctx.fill();
  ctx.drawImage(qrImg, 68, footerY + 15, 118, 118);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 22px system-ui, "PingFang SC", sans-serif';
  ctx.fillText('扫码查看高清图与卖家联系方式', 208, footerY + 56);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 16px system-ui, "PingFang SC", sans-serif';
  ctx.fillText('华水 × 乌大留学生互助平台 · 仅校内线下面交 · 严禁私下换汇', 208, footerY + 90);
  ctx.fillStyle = '#3693f5';
  ctx.font = '600 15px ui-monospace, monospace';
  ctx.fillText('yaro944.github.io/lz', 208, footerY + 120);

  return canvas.toDataURL('image/png');
}
