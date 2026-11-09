import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_FOLDERS,
  MAX_IMAGE_BYTES,
  saveImage,
  type ImageFolder,
} from "@/lib/storage";

/** Admin-only image upload. Body: multipart form with `file` and `folder`. Returns { url }. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const folder = form?.get("folder");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }
  if (typeof folder !== "string" || !IMAGE_FOLDERS.includes(folder as ImageFolder)) {
    return NextResponse.json({ error: "Unknown upload folder." }, { status: 400 });
  }
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Use a JPG, PNG, WebP or AVIF image." }, { status: 415 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Images must be 4 MB or smaller." }, { status: 413 });
  }

  try {
    const url = await saveImage(Buffer.from(await file.arrayBuffer()), folder as ImageFolder);
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json({ error: "That file couldn't be read as an image." }, { status: 422 });
  }
}
