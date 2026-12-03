/** Largest picture accepted from the device, before it is shrunk for upload. */
export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

/** Longest side, in pixels, of a picture after shrinking (plenty for a recipe card or avatar). */
export const MAX_IMAGE_SIDE = 1024;

/** JPEG quality used when shrinking, from 0 to 1. */
const JPEG_QUALITY = 0.8;

/**
 * Largest upload the backend stores (its `MAX_PHOTO_BYTES`). Shrunk photos are usually far smaller,
 * which keeps the free database and its traffic small.
 */
export const MAX_UPLOAD_BYTES = 512 * 1024;

/** Image formats the backend accepts as data URLs. */
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

/**
 * Reads a chosen picture and shrinks it to at most `MAX_IMAGE_SIDE` pixels as a JPEG, returning a
 * data URL to send to the backend, or rejects with a message. If the original is already smaller
 * than the shrunk copy, the original is kept.
 */
export async function readImageFile(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error('Choose a PNG, JPEG, GIF, or WebP image.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Choose an image smaller than 20 MB.');
  }
  const original = await readAsDataUrl(file);
  const shrunk = await shrink(original).catch(() => original);
  const smallest = dataUrlBytes(shrunk) < dataUrlBytes(original) ? shrunk : original;
  if (dataUrlBytes(smallest) > MAX_UPLOAD_BYTES) {
    throw new Error('That image is too large. Try a smaller picture.');
  }
  return smallest;
}

/** Size in bytes of the image a data URL holds (not of its base64 text). */
export function dataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return (base64.length * 3) / 4 - padding;
}

/** Reads a file as a data URL (`FileReader` is callback-based, so wrap it in a promise). */
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('That image could not be read.'));
    reader.readAsDataURL(file);
  });
}

/** Redraws an image no larger than `MAX_IMAGE_SIDE` and encodes it as a JPEG data URL. */
function shrink(dataUrl: string): Promise<string> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    // No canvas (e.g. a test DOM): keep the original picture.
    return Promise.reject(new Error('Canvas is not available.'));
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      // JPEG has no transparency, so paint transparent areas (e.g. in a PNG) white.
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
    };
    image.onerror = () => reject(new Error('That image could not be read.'));
    image.src = dataUrl;
  });
}
