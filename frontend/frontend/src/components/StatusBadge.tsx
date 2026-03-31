import type { JobStatus } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const config: Record<JobStatus, { label: string; className: string }> = {
  uploaded: { label: "Uploaded", className: "bg-status-uploaded/15 text-status-uploaded border-status-uploaded/25" },
  processing: { label: "Processing", className: "bg-status-processing/15 text-status-processing border-status-processing/25" },
  completed: { label: "Completed", className: "bg-status-completed/15 text-status-completed border-status-completed/25" },
  failed: { label: "Failed", className: "bg-status-failed/15 text-status-failed border-status-failed/25" },
};

export function StatusBadge({ status }: { status: JobStatus }) {
  const c = config[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", c.className)}>
      {status === "processing" && <Loader2 className="h-3 w-3 animate-spin" />}
      {c.label}
    </span>
  );
}
