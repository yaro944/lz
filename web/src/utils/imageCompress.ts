/**
 * Compresses user-selected photos directly in the browser to lightweight WebP/JPEG
 * (~80-160 KB) to save mobile data across China/Russia networks and keep storage lean.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1080,
  quality = 0.78,
): Promise<{ dataUrl: string; blob: Blob; ext: string }> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('图片读取失败，请更换常见图片格式（JPG/PNG/WebP）'));
      el.src = bitmapUrl;
    });

    let { width, height } = img;
    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('浏览器不支持画布压缩');
    ctx.drawImage(img, 0, 0, width, height);

    const tryFormat = (mime: string): Promise<Blob | null> =>
      new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, quality));

    let blob = await tryFormat('image/webp');
    let ext = 'webp';
    if (!blob || blob.type !== 'image/webp') {
      blob = await tryFormat('image/jpeg');
      ext = 'jpg';
    }
    if (!blob) throw new Error('图片压缩失败');

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('编码失败'));
      reader.readAsDataURL(blob!);
    });

    return { dataUrl, blob, ext };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
