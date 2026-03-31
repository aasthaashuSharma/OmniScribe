import { useCallback, useState } from "react";
import { Upload, FileAudio, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { uploadFile, processMeeting } from "@/lib/api";   
import { toast } from "sonner";

interface FileUploadProps {
  onUploadComplete: () => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setPendingFiles((prev) => [...prev, ...files]);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setPendingFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadAll = async () => {
  setUploading(true);

  try {
    for (const file of pendingFiles) {
      // ✅ Step 1: Upload file
      const uploadRes = await uploadFile(file);

      // ✅ Step 2: Trigger background processing
      await processMeeting(uploadRes.job_id);
    }

    toast.success(`${pendingFiles.length} file(s) uploaded & processing started`);

    setPendingFiles([]);
    onUploadComplete(); // refresh jobs

  } catch (err) {
    console.error(err);
    toast.error("Upload failed. Please try again.");
  } finally {
    setUploading(false);
  }
};

  return (
    <div className="space-y-4">
      <div
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all cursor-pointer ${
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/40 hover:bg-accent/50"
        }`}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept="audio/*,video/*"
          className="hidden"
          onChange={handleFileSelect}
        />
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-3">
          <Upload className="h-5 w-5 text-primary" />
        </div>
        <p className="text-sm font-medium text-foreground">
          Drop audio/video files here or click to browse
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Supports MP3, WAV, MP4, WebM and more
        </p>
      </div>

      <AnimatePresence>
        {pendingFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {pendingFiles.map((file, index) => (
              <motion.div
                key={`${file.name}-${index}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-3 rounded-lg bg-accent/50 px-3 py-2"
              >
                <FileAudio className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-foreground truncate flex-1">{file.name}</span>
                <span className="text-xs text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(1)} MB
                </span>
                <button onClick={() => removeFile(index)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ))}
            <Button onClick={uploadAll} disabled={uploading} className="w-full">
              {uploading ? "Uploading…" : `Upload ${pendingFiles.length} file(s)`}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
