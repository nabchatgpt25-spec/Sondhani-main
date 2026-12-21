export type UploadPurpose = 'avatar' | 'cover' | 'community' | 'donation_proof' | 'cms' | 'certificate';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_PROOF_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageIfNeeded(file: File, purpose: UploadPurpose): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/gif' || file.type === 'application/pdf') {
    return rawDataUrl;
  }

  const maxDimension =
    purpose === 'avatar'
      ? 640
      : purpose === 'certificate'
      ? 2200
      : purpose === 'cover'
      ? 1600
      : 1400;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
      if (scale === 1 && file.size <= (purpose === 'certificate' ? 2_400_000 : 1_200_000)) {
        resolve(rawDataUrl);
        return;
      }
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const outputMime =
        file.type === 'image/png'
          ? 'image/png'
          : file.type === 'image/webp'
          ? 'image/webp'
          : 'image/jpeg';
      resolve(canvas.toDataURL(outputMime, purpose === 'certificate' ? 0.92 : 0.86));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function uploadMediaFile(
  file: File,
  purpose: UploadPurpose,
  accessToken?: string | null
): Promise<{ url: string; storage: string; bucket: string }> {
  const allowed = purpose === 'donation_proof' ? ALLOWED_PROOF_TYPES : ALLOWED_IMAGE_TYPES;
  if (!allowed.has(file.type)) {
    throw new Error(
      purpose === 'donation_proof'
        ? 'Please select a JPG, PNG, WebP, or PDF file.'
        : 'Please select a JPG, PNG, WebP, or GIF image.'
    );
  }

  const maxRawBytes = purpose === 'avatar' ? 5 * 1024 * 1024 : 8 * 1024 * 1024;
  if (file.size > maxRawBytes) {
    throw new Error(
      purpose === 'avatar'
        ? 'Avatar image must be 5 MB or smaller.'
        : 'Selected file must be 8 MB or smaller.'
    );
  }

  const dataUrl = await compressImageIfNeeded(file, purpose);
  const res = await fetch('/api/uploads/image', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({
      purpose,
      fileName: file.name,
      dataUrl,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.url) {
    throw new Error(payload?.error || 'Unable to upload file.');
  }
  return {
    url: String(payload.url),
    storage: String(payload.storage || 'preview'),
    bucket: String(payload.bucket || ''),
  };
}
