const BASE_URL = "http://127.0.0.1:8000/api/v1/meeting";

// 🔹 Types
export interface UploadResponse {
  job_id: string;
  filename: string;
  file_path: string;
  status: "uploaded" | "processing" | "completed" | "failed";
  uploaded_at: string;
  processing_started_at?: string | null;
  completed_at?: string | null;
}

export interface Job {
  job_id: string;
  filename: string;
  status: "uploaded" | "processing" | "completed" | "failed";
  uploaded_at: string;
  processing_started_at?: string | null;
  completed_at?: string | null;
}
export type JobStatus = "uploaded" | "processing" | "completed" | "failed";

export interface ResultResponse {
  status: "pending" | "processing" | "completed" | "failed";
  summary?: string;
  action_items?: string[];
}

export interface ProcessResponse {
  task_id: string;
  status: "processing" | "queued";

}

// 🔹 Global response handler
const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || "API Error");
  }
  return res.json();
};

// 🔹 Upload File
export const uploadFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  return handleResponse(res);
};

// 🔹 Trigger Processing (Celery)
export const processMeeting = async (job_id: string): Promise<ProcessResponse> => {
  const res = await fetch(`${BASE_URL}/process/${job_id}`, {
    method: "POST",
  });

  return handleResponse(res);
};

// 🔹 Get All Jobs
export const getJobs = async (): Promise<Job[]> => {
  const res = await fetch(`${BASE_URL}/jobs`);
  const data = await handleResponse(res);

  return data.map((job: any) => ({
    job_id: job.job_id,
    filename: job.filename,
    status: job.status ?? "uploaded",
    uploaded_at: job.uploaded_at ?? new Date().toISOString(),
    processing_started_at: job.processing_started_at ?? null,
    completed_at: job.completed_at ?? null,
  }));
};

// 🔹 Get Result
export const getResult = async (filename: string): Promise<ResultResponse> => {
  const res = await fetch(`${BASE_URL}/result/${filename}`);
  return handleResponse(res);
};