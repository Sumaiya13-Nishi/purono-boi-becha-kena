import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

/**
 * Local-disk image storage. Files live in ./uploads (outside /public so they are
 * served at runtime through the /uploads/[file] route handler).
 *
 * To deploy on a serverless host (Vercel), replace saveImages/deleteImage with
 * an S3 / Cloudinary / Supabase Storage implementation. Nothing else changes.
 */
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const MAX_IMAGES = 4;
const MAX_BYTES = 3 * 1024 * 1024;

export const UPLOAD_NAME_RE = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

function detectExtension(buf: Buffer): "jpg" | "png" | "webp" | null {
  if (buf.length > 12) {
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
    if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
    if (buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return "webp";
  }
  return null;
}

export async function saveImages(
  files: File[],
): Promise<{ urls: string[]; error?: string }> {
  const real = files.filter((f) => f && f.size > 0);
  if (real.length > MAX_IMAGES) {
    return { urls: [], error: `You can upload at most ${MAX_IMAGES} photos.` };
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  const urls: string[] = [];
  for (const file of real) {
    if (file.size > MAX_BYTES) {
      return { urls: [], error: `${file.name} is larger than 3 MB.` };
    }
    // Trust the file's actual bytes, not the client-supplied type or name.
    const buf = Buffer.from(await file.arrayBuffer());
    const ext = detectExtension(buf);
    if (!ext) {
      return { urls: [], error: `${file.name} is not a JPEG, PNG or WebP image.` };
    }
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(UPLOAD_DIR, name), buf);
    urls.push(`/uploads/${name}`);
  }
  return { urls };
}

export async function deleteImage(url: string) {
  const name = path.basename(url);
  if (!UPLOAD_NAME_RE.test(name)) return;
  await unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
}

export const parseImages = (images: string) =>
  images ? images.split(",").filter(Boolean) : [];
