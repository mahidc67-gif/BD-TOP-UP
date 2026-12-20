/**
 * Compresses an uploaded image file to a small JPEG/WebP data URL so it fits
 * comfortably under Firestore document size limits (<= 90KB).
 */
export async function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality = 0.72
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('অনুগ্রহ করে একটি সঠিক ছবি (JPG, PNG, WebP) সিলেক্ট করুন।');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('ছবি পড়া যায়নি।'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('ছবি লোড করা যায়নি।'));
    el.src = rawDataUrl;
  });

  let { width, height } = img;
  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('ব্রাউজার ইমেজ প্রসেসিং সাপোর্ট করছে না।');
  }
  ctx.drawImage(img, 0, 0, width, height);

  let output = canvas.toDataURL('image/webp', quality);
  if (!output.startsWith('data:image/webp') || output.length > 95000) {
    output = canvas.toDataURL('image/jpeg', Math.min(0.68, quality));
  }
  if (output.length > 110000) {
    output = canvas.toDataURL('image/jpeg', 0.5);
  }
  if (output.length > 118000) {
    throw new Error('ছবিটি অনেক বড়। অনুগ্রহ করে ছোট ছবি বা Image URL ব্যবহার করুন।');
  }
  return output;
}

export function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned.slice(0, 48) || `item-${Date.now()}`;
}
