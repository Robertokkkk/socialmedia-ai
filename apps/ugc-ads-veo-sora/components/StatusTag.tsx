import type { JobStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  JobStatus,
  { label: string; dot: string; bg: string; text: string }
> = {
  processing: {
    label: "Processing",
    dot: "bg-status-processing",
    bg: "bg-status-processing-bg",
    text: "text-status-processing",
  },
  done: {
    label: "Done",
    dot: "bg-status-done",
    bg: "bg-status-done-bg",
    text: "text-status-done",
  },
  failed: {
    label: "Failed",
    dot: "bg-status-failed",
    bg: "bg-status-failed-bg",
    text: "text-status-failed",
  },
};

export function StatusTag({ status }: { status: JobStatus }) {
  const c = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-0.5 font-display text-[11px] font-medium uppercase tracking-wide ${c.bg} ${c.text}`}
    >
      <span className={`relative flex h-1.5 w-1.5 rounded-full ${c.dot}`}>
        {status === "processing" && (
          <span
            className="status-spin absolute -inset-1 rounded-full border border-status-processing"
            style={{ borderTopColor: "transparent" }}
            aria-hidden
          />
        )}
      </span>
      {c.label}
    </span>
  );
}
