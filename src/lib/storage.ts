import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";
import sharp from "sharp";

/**
 * Image storage.
 * - With BLOB_READ_WRITE_TOKEN set: Vercel Blob (production).
 * - Without it: files in ./.uploads served by src/app/uploads (local development only).
 *
 * Every image is re-encoded with sharp: this checks it really is an image, applies the
 * EXIF rotation, strips metadata (e.g. GPS), caps the size and converts it to WebP.
 */

export const IMAGE_FOLDERS = ["companies", "cars"] as const;
export type ImageFolder = (typeof IMAGE_FOLDERS)[number];

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // stays under Vercel's 4.5 MB request limit

const LOCAL_DIR = path.join(process.cwd(), ".uploads");
const LOCAL_PREFIX = "/uploads/";

const MAX_SIZE: Record<ImageFolder, number> = { companies: 512, cars: 1600 };

function blobEnabled() {
  if (process.env.BLOB_READ_WRITE_TOKEN) return true;
  if (process.env.VERCEL) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set. Image uploads need Vercel Blob on Vercel.");
  }
  return false;
}

export async function saveImage(input: Buffer, folder: ImageFolder): Promise<string> {
  const size = MAX_SIZE[folder];
  const image = await sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: size, height: size, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  const name = `${folder}/${randomUUID()}.webp`;

  if (blobEnabled()) {
    const blob = await put(name, image, {
      access: "public",
      contentType: "image/webp",
      addRandomSuffix: false,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });
    return blob.url;
  }

  const file = path.join(LOCAL_DIR, name);
  await mkdir(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ file, image);
  return LOCAL_PREFIX + name;
}

/** Best-effort delete; never throws (an orphaned file is better than a failed save). */
export async function deleteImages(urls: (string | null | undefined)[]) {
  const targets = urls.filter((u): u is string => !!u);
  if (!targets.length) return;
  const blobUrls = targets.filter((u) => u.startsWith("https://"));
  const localUrls = targets.filter((u) => u.startsWith(LOCAL_PREFIX));
  try {
    if (blobUrls.length && process.env.BLOB_READ_WRITE_TOKEN) await del(blobUrls);
    await Promise.all(
      localUrls.map(async (u) => {
        const file = localPath(u.slice(LOCAL_PREFIX.length).split("/"));
        if (file) await unlink(/*turbopackIgnore: true*/ file).catch(() => {});
      }),
    );
  } catch (error) {
    console.error("Failed to delete images", error);
  }
}

/** Resolves a local upload path safely inside .uploads (no `..` escapes). */
function localPath(segments: string[]): string | null {
  if (!segments.length || segments.some((s) => !s || s === "." || s === ".." || s.includes("\\"))) {
    return null;
  }
  const file = path.join(LOCAL_DIR, ...segments);
  return file.startsWith(LOCAL_DIR + path.sep) ? file : null;
}

export async function readLocalImage(segments: string[]): Promise<Buffer | null> {
  const file = localPath(segments);
  if (!file || !file.endsWith(".webp")) return null;
  return readFile(/*turbopackIgnore: true*/ file).catch(() => null);
}
