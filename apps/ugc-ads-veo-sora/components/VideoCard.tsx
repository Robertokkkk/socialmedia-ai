"use client";

import { useState } from "react";
import type { Job } from "@/lib/types";
import { StatusTag } from "./StatusTag";

export function VideoCard({
  job,
  onRetried,
}: {
  job: Job;
  onRetried: () => void;
}) {
  const [retrying, setRetrying] = useState(false);

  async function retry() {
    setRetrying(true);
    try {
      await fetch(`/api/jobs/${job.id}/retry`, { method: "POST" });
      onRetried();
    } finally {
      setRetrying(false);
    }
  }

  return (
    <li className="flex gap-4 rounded-sm border border-border bg-surface p-3">
      <div className="aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-sm border border-border bg-canvas">
        {job.status === "done" && job.videoUrl ? (
          <video
            src={job.videoUrl}
            className="h-full w-full object-cover"
            muted
            controls
            playsInline
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={job.photoUrl}
            alt=""
            className="h-full w-full object-cover opacity-60"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate font-display text-sm font-semibold text-ink">
            {job.productName}
          </p>
          <StatusTag status={job.status} />
        </div>
        <p className="font-mono text-xs text-ink-muted">
          {new Date(job.createdAt).toLocaleString()}
        </p>
        {job.status === "failed" && (
          <p className="text-xs text-status-failed">
            {job.error ?? "Generation failed."}
          </p>
        )}
        <div className="mt-auto flex gap-3 pt-1">
          {job.status === "done" && job.videoUrl && (
            <a
              href={job.videoUrl}
              download
              className="text-xs font-medium text-accent hover:underline"
            >
              Download
            </a>
          )}
          {job.status === "failed" && (
            <button
              type="button"
              onClick={retry}
              disabled={retrying}
              className="text-xs font-medium text-accent hover:underline disabled:opacity-50"
            >
              {retrying ? "Retrying…" : "Retry"}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
