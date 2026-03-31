import { useState, useEffect, useCallback } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { AppNavbar } from "@/components/AppNavbar";
import { FileUpload } from "@/components/FileUpload";
import { JobsTable } from "@/components/JobsTable";
import { AnalyticsCharts } from "@/components/AnalyticsCharts";
import { getJobs, type Job } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { Info, BarChart3, Clock, FileAudio, CheckCircle2, AlertCircle } from "lucide-react";

const Index = () => {
  const [activeView, setActiveView] = useState("dashboard");
  const [jobs, setJobs] = useState<Job[]>([]);

 const loadJobs = useCallback(async () => {
  console.log("Calling getJobs API...");
  const data = await getJobs();
  console.log("Jobs data:", data);
  setJobs(data);
}, []);

  useEffect(() => {
    loadJobs();
    const interval = setInterval(loadJobs, 4000);
    return () => clearInterval(interval);
  }, [loadJobs]);

  const stats = {
    total: jobs.length,
    uploaded: jobs.filter((j) => j.status === "uploaded").length,
    processing: jobs.filter((j) => j.status === "processing").length,
    completed: jobs.filter((j) => j.status === "completed").length,
    failed: jobs.filter((j) => j.status === "failed").length,
  };

  return (
    <div className="flex h-screen bg-background">
      <AppSidebar activeView={activeView} onViewChange={setActiveView} />
      <div className="flex-1 flex flex-col min-w-0">
        <AppNavbar />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            <AnimatePresence mode="wait">
              {activeView === "dashboard" && (
                <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Total Jobs", value: stats.total, icon: FileAudio, color: "text-primary" },
                      { label: "Processing", value: stats.processing, icon: Clock, color: "text-status-processing" },
                      { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-status-completed" },
                      { label: "Failed", value: stats.failed, icon: AlertCircle, color: "text-status-failed" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-muted-foreground">{stat.label}</span>
                          <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        </div>
                        <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Uploaded files list with status */}
                  {jobs.length > 0 && (
                    <div className="space-y-3">
                      <h2 className="text-lg font-semibold text-foreground">Uploaded Files</h2>
                      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden divide-y divide-border">
                        {jobs.map((job) => (
                          <div key={job.job_id} className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <FileAudio className="h-4 w-4 text-muted-foreground shrink-0" />
                              <span className="text-sm font-medium text-foreground truncate">{job.filename}</span>
                            </div>
                            <span
                              className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                                job.status === "completed"
                                  ? "bg-status-completed/10 text-status-completed"
                                  : job.status === "processing"
                                  ? "bg-status-processing/10 text-status-processing"
                                  : job.status === "failed"
                                  ? "bg-status-failed/10 text-status-failed"
                                  : "bg-status-uploaded/10 text-status-uploaded"
                              }`}
                            >
                              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Analytics Charts */}
                  {stats.total > 0 ? (
                    <AnalyticsCharts jobs={jobs} />
                  ) : (
                    <div className="rounded-xl border border-border bg-card p-12 text-center shadow-card">
                      <BarChart3 className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">No data yet. Upload and process files to see analytics.</p>
                    </div>
                  )}
                </motion.div>
              )}

              {activeView === "uploads" && (
                <motion.div key="uploads" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <h1 className="text-xl font-semibold text-foreground">Upload Files</h1>
                  <FileUpload onUploadComplete={loadJobs} />

                  {/* Jobs Table */}
                  <section>
                    <JobsTable jobs={jobs} onRefresh={loadJobs} />
                  </section>
                </motion.div>
              )}

              {activeView === "analytics" && (
                <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                  <h1 className="text-xl font-semibold text-foreground">Analytics</h1>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Total Jobs", value: stats.total, icon: FileAudio, color: "text-primary" },
                      { label: "Uploaded", value: stats.uploaded, icon: Clock, color: "text-status-uploaded" },
                      { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-status-completed" },
                      { label: "Failed", value: stats.failed, icon: AlertCircle, color: "text-status-failed" },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
                          <s.icon className={`h-4 w-4 ${s.color}`} />
                        </div>
                        <p className="text-2xl font-semibold text-foreground">{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {stats.total > 0 && (
                    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
                      <h3 className="text-sm font-medium text-foreground mb-3">Status Breakdown</h3>
                      <div className="flex h-4 rounded-full overflow-hidden bg-accent">
                        {stats.completed > 0 && <div className="bg-status-completed transition-all" style={{ width: `${(stats.completed / stats.total) * 100}%` }} />}
                        {stats.processing > 0 && <div className="bg-status-processing transition-all" style={{ width: `${(stats.processing / stats.total) * 100}%` }} />}
                        {stats.uploaded > 0 && <div className="bg-status-uploaded transition-all" style={{ width: `${(stats.uploaded / stats.total) * 100}%` }} />}
                        {stats.failed > 0 && <div className="bg-status-failed transition-all" style={{ width: `${(stats.failed / stats.total) * 100}%` }} />}
                      </div>
                      <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-status-completed" /> Completed ({stats.completed})</span>
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-status-processing" /> Processing ({stats.processing})</span>
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-status-uploaded" /> Uploaded ({stats.uploaded})</span>
                        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-status-failed" /> Failed ({stats.failed})</span>
                      </div>
                    </div>
                  )}

                  {stats.total > 0 ? (
                    <AnalyticsCharts jobs={jobs} />
                  ) : (
                    <div className="rounded-xl border border-border bg-card p-12 text-center shadow-card">
                      <BarChart3 className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground">No data yet. Upload and process files to see analytics.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
