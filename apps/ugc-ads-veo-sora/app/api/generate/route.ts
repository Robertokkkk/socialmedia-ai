import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { getClient } from "@/lib/clients";
import { createJob } from "@/lib/store";
import { triggerGeneration } from "@/lib/n8n";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fieldError(field: string, message: string) {
  return NextResponse.json({ error: message, field }, { status: 400 });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const clientId = String(formData.get("clientId") ?? "");
  const productName = String(formData.get("productName") ?? "").trim();
  const avatarDescription = String(formData.get("avatarDescription") ?? "").trim();
  const productFeatures = String(formData.get("productFeatures") ?? "").trim();
  const videoSetting = String(formData.get("videoSetting") ?? "").trim();
  const photo = formData.get("photo");

  if (!getClient(clientId)) return fieldError("clientId", "Unknown client.");
  if (!productName) return fieldError("productName", "Product name is required.");
  if (!avatarDescription) return fieldError("avatarDescription", "Avatar description is required.");
  if (!productFeatures) return fieldError("productFeatures", "Product features are required.");
  if (!videoSetting) return fieldError("videoSetting", "Video setting is required.");
  if (!(photo instanceof File) || photo.size === 0) {
    return fieldError("photo", "A product photo is required.");
  }
  if (!ALLOWED_TYPES.includes(photo.type)) {
    return fieldError("photo", "Photo must be a JPEG, PNG, or WEBP image.");
  }
  if (photo.size > MAX_PHOTO_BYTES) {
    return fieldError("photo", "Photo must be smaller than 8MB.");
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const extension = photo.type === "image/png" ? "png" : photo.type === "image/webp" ? "webp" : "jpg";
  const filename = `${randomUUID()}.${extension}`;
  const bytes = Buffer.from(await photo.arrayBuffer());
  await writeFile(path.join(uploadsDir, filename), bytes);

  const photoUrl = `${request.nextUrl.origin}/uploads/${filename}`;

  const job = await createJob({
    clientId,
    productName,
    avatarDescription,
    productFeatures,
    videoSetting,
    photoUrl,
  });

  await triggerGeneration(job);

  return NextResponse.json({ jobId: job.id }, { status: 201 });
}
