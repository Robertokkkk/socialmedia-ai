import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getJob, updateJobStatus } from "@/lib/store";

// Called by the real n8n workflow once it's wired (see lib/n8n.ts). This
// route is excluded from the password gate in proxy.ts since n8n calls it
// with no session cookie — CALLBACK_SECRET is the only guard, so set it
// once the real webhook exists.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const secret = process.env.CALLBACK_SECRET;
  if (secret && request.headers.get("x-callback-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const job = await getJob(id);
  if (!job) {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (status !== "done" && status !== "failed") {
    return NextResponse.json({ error: "status must be 'done' or 'failed'." }, { status: 400 });
  }

  await updateJobStatus(id, {
    status,
    videoUrl: typeof body.videoUrl === "string" ? body.videoUrl : undefined,
    error: typeof body.error === "string" ? body.error : undefined,
  });

  return NextResponse.json({ ok: true });
}
