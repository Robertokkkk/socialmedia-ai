"use client";

import { useCallback, useEffect, useState } from "react";
import type { Job } from "@/lib/types";
import { VideoCard } from "./VideoCard";

export function VideosPanel({
  clientId,
  clientName,
  refreshKey,
}: {
  clientId: string;
  clientName: string;
  refreshKey: number;
}) {
  const [jobs, setJobs] = useState<Job[] | null>(null);

  const fetchJobs = useCallback(async () => {
    const res = await fetch(`/api/jobs?client=${encodeURIComponent(clientId)}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    setJobs(data.jobs as Job[]);
  }, [clientId]);

  useEffect(() => {
    // Polling an endpoint and applying the result is exactly what effects
    // are for — the lint rule's sync-setState check doesn't see through the
    // fetch/await, so it's disabled here rather than worked around.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchJobs();
  }, [refreshKey, fetchJobs]);

  useEffect(() => {
    const hasProcessing = jobs === null || jobs.some((j) => j.status === "processing");
    const interval = setInterval(fetchJobs, hasProcessing ? 4000 : 15000);
    return () => clearInterval(interval);
  }, [jobs, fetchJobs]);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-xs font-semibold uppercase tracking-widest text-ink-muted">
          Your videos — {clientName}
        </h2>
        {jobs && <span className="font-mono text-xs text-ink-muted">{jobs.length}</span>}
      </div>

      {jobs === null ? (
        <p className="text-sm text-ink-muted">Loading…</p>
      ) : jobs.length === 0 ? (
        <p className="rounded-sm border border-dashed border-border bg-surface p-6 text-sm text-ink-muted">
          No videos yet for {clientName}. Fill out the form to generate the first one.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {jobs.map((job) => (
            <VideoCard key={job.id} job={job} onRetried={fetchJobs} />
          ))}
        </ul>
      )}
    </section>
  );
}
