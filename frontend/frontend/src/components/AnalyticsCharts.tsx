import { useMemo } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { Job } from "@/lib/api";
import { format, subDays, startOfDay } from "date-fns";

interface AnalyticsChartsProps {
  jobs: Job[];
}

const STATUS_COLORS = {
  completed: "hsl(142 71% 45%)",
  processing: "hsl(217 91% 60%)",
  uploaded: "hsl(45 93% 47%)",
  failed: "hsl(0 72% 51%)",
};

export function AnalyticsCharts({ jobs }: AnalyticsChartsProps) {
  const trendData = useMemo(() => {
    const days = 7;
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayEnd = new Date(day.getTime() + 86400000);
      const dayJobs = jobs.filter((j) => {
        const d = new Date(j.uploaded_at);
        return d >= day && d < dayEnd;
      });
      data.push({
        date: format(day, "MMM dd"),
        uploaded: dayJobs.filter((j) => j.status === "uploaded").length,
        processing: dayJobs.filter((j) => j.status === "processing").length,
        completed: dayJobs.filter((j) => j.status === "completed").length,
        failed: dayJobs.filter((j) => j.status === "failed").length,
        total: dayJobs.length,
      });
    }
    return data;
  }, [jobs]);

  const pieData = useMemo(() => {
    const counts = { completed: 0, processing: 0, uploaded: 0, failed: 0 };
    jobs.forEach((j) => {
      if (j.status in counts) counts[j.status]++;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));
  }, [jobs]);

  const processingTimeData = useMemo(() => {
    return jobs
      .filter((j) => j.status === "completed" && j.processing_started_at && j.completed_at)
      .slice(0, 10)
      .map((j) => ({
        name: j.filename.length > 18 ? j.filename.slice(0, 15) + "…" : j.filename,
        duration: Math.round(
          (new Date(j.completed_at!).getTime() - new Date(j.processing_started_at!).getTime()) / 1000
        ),
      }));
  }, [jobs]);

  const cardClass = "rounded-xl border border-border bg-card p-5 shadow-card";

  return (
    <div className="space-y-6">
      {/* Trend Area Chart */}
      <div className={cardClass}>
        <h3 className="text-sm font-medium text-foreground mb-4">Jobs Over Last 7 Days</h3>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="gradCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={STATUS_COLORS.completed} stopOpacity={0.3} />
                <stop offset="95%" stopColor={STATUS_COLORS.completed} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={STATUS_COLORS.failed} stopOpacity={0.3} />
                <stop offset="95%" stopColor={STATUS_COLORS.failed} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "0.5rem",
                fontSize: "12px",
              }}
            />
            <Area type="monotone" dataKey="completed" stroke={STATUS_COLORS.completed} fill="url(#gradCompleted)" strokeWidth={2} />
            <Area type="monotone" dataKey="failed" stroke={STATUS_COLORS.failed} fill="url(#gradFailed)" strokeWidth={2} />
            <Area type="monotone" dataKey="uploaded" stroke={STATUS_COLORS.uploaded} fill="transparent" strokeWidth={2} strokeDasharray="4 4" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className={cardClass}>
          <h3 className="text-sm font-medium text-foreground mb-4">Status Distribution</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name.toLowerCase() as keyof typeof STATUS_COLORS] || "#888"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">No data</div>
          )}
        </div>

        {/* Processing Time Bar Chart */}
        <div className={cardClass}>
          <h3 className="text-sm font-medium text-foreground mb-4">Processing Time (seconds)</h3>
          {processingTimeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={processingTimeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`${value}s`, "Duration"]}
                />
                <Bar dataKey="duration" fill={STATUS_COLORS.processing} radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-muted-foreground">No completed jobs yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
