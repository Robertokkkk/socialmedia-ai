import { NextResponse } from "next/server";
import { createJob, getJob, updateJobStatus } from "@/lib/store";
import { triggerGeneration } from "@/lib/n8n";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const original = await getJob(id);
  if (!original) {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }

  const job = await createJob({
    clientId: original.clientId,
    productName: original.productName,
    avatarDescription: original.avatarDescription,
    productFeatures: original.productFeatures,
    videoSetting: original.videoSetting,
    photoUrl: original.photoUrl,
  });

  try {
    await triggerGeneration(job);
  } catch (err) {
    await updateJobStatus(job.id, {
      status: "failed",
      error: err instanceof Error ? err.message : "Retry failed to start.",
    });
  }

  return NextResponse.json({ jobId: job.id }, { status: 201 });
}
