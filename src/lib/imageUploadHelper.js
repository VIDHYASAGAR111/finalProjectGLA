// Shared client-side image validation & smart WebP/JPEG compression helper for CMS uploads

const ALLOWED_UPLOAD_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

const loadImageElement = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image preview.'));
    img.src = src;
  });

/**
 * Validates an image file (up to 10 MB) and automatically optimizes large non-GIF
 * banners (> 1.1 MB or > 1600px wide) into crisp WebP/JPEG so uploads succeed fast
 * and stay under cloud CDN limits.
 */
export async function prepareImageForUpload(file) {
  if (!file) {
    throw new Error('No image file selected.');
  }

  const mime = String(file.type || '').toLowerCase();
  if (!ALLOWED_UPLOAD_TYPES.has(mime)) {
    throw new Error('Only PNG, JPEG, WEBP, or GIF image files are allowed.');
  }

  if (file.size === 0 || file.size > 10 * 1024 * 1024) {
    throw new Error('Please choose an image file smaller than 10 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Preserve animated GIFs directly (require <= 4.2 MB raw size)
  if (mime === 'image/gif') {
    if (file.size > 4.2 * 1024 * 1024) {
      throw new Error('GIF files must be 4.2 MB or smaller.');
    }
    return {
      filename: file.name || 'upload.gif',
      dataUrl: rawDataUrl,
    };
  }

  // Only compress/resize if file is > 1.1 MB or dimensions exceed 1600px
  try {
    const img = await loadImageElement(rawDataUrl);
    const maxW = 1600;
    const maxH = 1600;
    const scale = Math.min(1, maxW / (img.naturalWidth || maxW), maxH / (img.naturalHeight || maxH));
    const needsResize = scale < 1;
    const needsCompress = file.size > 1.1 * 1024 * 1024;

    if (!needsResize && !needsCompress) {
      return {
        filename: file.name || 'upload.webp',
        dataUrl: rawDataUrl,
      };
    }

    const targetW = Math.max(1, Math.round((img.naturalWidth || 1200) * scale));
    const targetH = Math.max(1, Math.round((img.naturalHeight || 628) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { filename: file.name || 'upload.webp', dataUrl: rawDataUrl };
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP (small & crisp), fall back to JPEG if browser returns non-webp
    let outUrl = canvas.toDataURL('image/webp', 0.86);
    let outExt = 'webp';
    if (!outUrl.startsWith('data:image/webp;base64,')) {
      outUrl = canvas.toDataURL('image/jpeg', 0.86);
      outExt = 'jpg';
    }

    const baseName = String(file.name || 'blog-image').replace(/\.[^.]+$/, '') || 'blog-image';
    return {
      filename: `${baseName}.${outExt}`,
      dataUrl: outUrl,
    };
  } catch {
    if (file.size <= 4.2 * 1024 * 1024) {
      return { filename: file.name || 'upload.webp', dataUrl: rawDataUrl };
    }
    throw new Error('Image is too large to process. Please upload a PNG, JPEG, or WEBP under 4 MB.');
  }
}
