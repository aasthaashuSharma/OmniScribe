import type { Job } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ResultModalProps {
  job: Job | null;
  open: boolean;
  onClose: () => void;
}

export function ResultModal({ job, open, onClose }: ResultModalProps) {
  if (!job) return null;

  const jobData = job as any; // ✅ move here

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            {job.filename}
          </DialogTitle>
        </DialogHeader>

        {jobData.result && (
          <div className="space-y-4">

            {/* Attendees */}
            {Array.isArray(jobData.result.attendees) && (
              <div>
                <h4 className="text-xs font-medium uppercase mb-1.5">Attendees</h4>
                <div className="flex flex-wrap gap-2">
                  {jobData.result.attendees.map((a: string) => (
                    <Badge key={a} variant="secondary">{a}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Items */}
            {Array.isArray(jobData.result.action_items) && (
              <div>
                <h4 className="text-xs font-medium uppercase mb-1.5">Action Items</h4>
                <ul className="space-y-2 text-sm">
                  {jobData.result.action_items.map((item: any, i: number) => (
                    <li key={i} className="border rounded p-2">
                      <p><strong>Task:</strong> {item.task}</p>
                      <p><strong>Owner:</strong> {item.owner}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Full JSON fallback */}
            <div>
              <h4 className="text-xs font-medium uppercase mb-1.5">Full Result</h4>
              <pre className="rounded-lg bg-accent p-3 text-xs overflow-x-auto">
                {JSON.stringify(jobData.result, null, 2)}
              </pre>
            </div>

          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}