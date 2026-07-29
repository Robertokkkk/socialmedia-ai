import type { Job } from "./types";
import { updateJobStatus } from "./store";

// Placeholder result used while N8N_WEBHOOK_URL is unset (mock mode). Swap
// point #1 — set N8N_WEBHOOK_URL once the workflow has a real Webhook +
// Respond to Webhook node; this file is the only place that needs to change.
const MOCK_VIDEO_URL =
  "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const MOCK_FAILURE_RATE = 0.15;
const MOCK_DELAY_MS_MIN = 6000;
const MOCK_DELAY_MS_MAX = 12000;

export async function triggerGeneration(job: Job): Promise<void> {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;

  if (!webhookUrl) {
    scheduleMockCompletion(job.id);
    return;
  }

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: job.id,
        callbackUrl: `${appUrl}/api/jobs/${job.id}/callback`,
        clientId: job.clientId,
        productName: job.productName,
        avatarDescription: job.avatarDescription,
        productFeatures: job.productFeatures,
        videoSetting: job.videoSetting,
        photoUrl: job.photoUrl,
      }),
    });
  } catch (err) {
    await updateJobStatus(job.id, {
      status: "failed",
      error: err instanceof Error ? err.message : "Failed to reach n8n webhook",
    });
  }
}

function scheduleMockCompletion(jobId: string) {
  const delay =
    MOCK_DELAY_MS_MIN + Math.random() * (MOCK_DELAY_MS_MAX - MOCK_DELAY_MS_MIN);

  setTimeout(() => {
    const failed = Math.random() < MOCK_FAILURE_RATE;
    void updateJobStatus(jobId, failed
      ? { status: "failed", error: "Mock generation failed (simulated) — retry to try again." }
      : { status: "done", videoUrl: MOCK_VIDEO_URL });
  }, delay);
}
