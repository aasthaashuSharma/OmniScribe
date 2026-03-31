import { useState } from "react";
import type { Job, JobStatus} from "@/lib/api";
import { processMeeting } from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import { ResultModal } from "@/components/ResultModal";
import { Button } from "@/components/ui/button";
import { Play, Eye, RotateCcw, Search, Filter } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { getResult } from "@/lib/api";
import { json } from "stream/consumers";



// manages jobs and clicks

interface JobsTableProps {
  jobs: Job[];
  onRefresh: () => void;
}

const statusFilters: { value: JobStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "uploaded", label: "Uploaded" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
];

export function JobsTable({ jobs, onRefresh }: JobsTableProps) {
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<JobStatus | "all">("all");


  
const handleViewResult = async (job: Job) => {
  try {
    const result = await getResult(job.filename);
    console.log("RESULT:", result);
    setSelectedJob({
      ...job,
      result, // ✅ attach result
    });

  } catch (err) {
    console.error(err);
  }
};
  const handleProcess = async (jobId: string) => {
    try {
      await processMeeting(jobId);
      toast.success("Processing started");
      onRefresh();
    } catch {
      toast.error("Failed to start processing");
    }
  };

  const handleProcessAll = async () => {
    const uploadedJobs = jobs.filter((j) => j.status === "uploaded");
    for (const job of uploadedJobs) {
      await processMeeting(job.job_id);
    }
    toast.success(`Started processing ${uploadedJobs.length} job(s)`);
    onRefresh();
  };

  const filtered = jobs.filter((j) => {
    const matchesSearch = j.filename.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || j.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const uploadedCount = jobs.filter((j) => j.status === "uploaded").length;

  const formatTime = (iso?: string) => {
    if (!iso) return "—";
    return format(new Date(iso), "MMM d, HH:mm");
  };

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-foreground">Jobs</h2>
          <div className="flex items-center gap-2">
            {uploadedCount > 0 && (
              <Button size="sm" onClick={handleProcessAll} className="gap-1.5">
                <Play className="h-3.5 w-3.5" />
                Process All ({uploadedCount})
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search files…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-input bg-background pl-9 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 focus:border-primary transition-colors"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            {statusFilters.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === f.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-accent/30">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">File</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">Uploaded</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Timestamps</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout">
                  {filtered.map((job) => (
                    <motion.tr
                      key={job.job_id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="border-b border-border last:border-0 hover:bg-accent/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-foreground block truncate max-w-[240px]">{job.filename}</span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-muted-foreground">{formatTime(job.uploaded_at)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="text-xs text-muted-foreground space-y-0.5">
                          {job.processing_started_at && <div>Started: {formatTime(job.processing_started_at)}</div>}
                          {job.completed_at && <div>Done: {formatTime(job.completed_at)}</div>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {job.status === "uploaded" && (
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => handleProcess(job.job_id)}>
                            <Play className="h-3 w-3" /> Process
                          </Button>
                        )}
                        {job.status === "completed" && (
                          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => handleViewResult(job)}>
                            <Eye className="h-3 w-3" /> View Result
                          </Button>
                        )}
                        {job.status === "failed" && (
                          <Button size="sm" variant="outline" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setSelectedJob(job)}>
                            <RotateCcw className="h-3 w-3" /> Details
                          </Button>
                        )}
                        {job.status === "processing" && (
                          <span className="text-xs text-muted-foreground">Running…</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">
                      {jobs.length === 0 ? "No jobs yet. Upload a file to get started." : "No jobs match your filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ResultModal job={selectedJob} open={!!selectedJob} onClose={() => setSelectedJob(null)} />
    </>
  );
}
