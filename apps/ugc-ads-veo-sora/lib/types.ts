export type JobStatus = "processing" | "done" | "failed";

export type Job = {
  id: string;
  clientId: string;
  productName: string;
  avatarDescription: string;
  productFeatures: string;
  videoSetting: string;
  photoUrl: string;
  status: JobStatus;
  videoUrl?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
};

export type NewJobInput = Omit<
  Job,
  "id" | "status" | "videoUrl" | "error" | "createdAt" | "updatedAt"
>;
