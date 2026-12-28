export const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_BYTES = 30 * 1024 * 1024;
const MAX_EDGE = 2400;

export const CATEGORIES = ['Moodboard', 'Portraits', 'Places', 'Style', 'Home', 'Objects', 'Work', 'Memories'];

/** Validate, then downscale very large photos so storage and export stay fast. */
export async function processImage(file: File) {
  if (!ACCEPTED.includes(file.type)) throw new Error(`${file.name}: only JPG, PNG and WebP images are supported.`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: larger than 30 MB.`);
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`${file.name}: this file could not be read as an image.`);
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  let blob: Blob = file;
  if (scale < 1) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, width, height);
    blob = await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Could not resize image.'))), file.type, 0.9),
    );
  }
  bmp.close();
  return { blob, width, height, name: file.name.replace(/\.[^.]+$/, '') };
}
