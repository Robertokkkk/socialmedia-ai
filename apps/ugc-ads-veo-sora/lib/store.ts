import { randomUUID } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import type { Job, JobStatus, NewJobInput } from "./types";

// File-based store for local dev/demo. Swap for a real database (e.g. Vercel
// Postgres) at deploy time — every call in this module goes through this one
// file, so that's the only place a swap touches.
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "jobs.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<Job[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Job[];
  } catch {
    return [];
  }
}

async function writeAll(jobs: Job[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(jobs, null, 2), "utf-8");
}

function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn);
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function listJobs(clientId: string): Promise<Job[]> {
  const jobs = await readAll();
  return jobs
    .filter((j) => j.clientId === clientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getJob(id: string): Promise<Job | undefined> {
  const jobs = await readAll();
  return jobs.find((j) => j.id === id);
}

export async function createJob(input: NewJobInput): Promise<Job> {
  return withWriteLock(async () => {
    const jobs = await readAll();
    const now = new Date().toISOString();
    const job: Job = {
      ...input,
      id: randomUUID(),
      status: "processing",
      createdAt: now,
      updatedAt: now,
    };
    jobs.push(job);
    await writeAll(jobs);
    return job;
  });
}

export async function updateJobStatus(
  id: string,
  update: { status: JobStatus; videoUrl?: string; error?: string }
): Promise<void> {
  return withWriteLock(async () => {
    const jobs = await readAll();
    const job = jobs.find((j) => j.id === id);
    if (!job) return;
    job.status = update.status;
    job.videoUrl = update.videoUrl;
    job.error = update.error;
    job.updatedAt = new Date().toISOString();
    await writeAll(jobs);
  });
}
