import { Queue } from "bullmq";
import { getRedis, isRedisAvailable } from "@/lib/redis";

const QUEUE_NAME = "export-jobs";

let exportQueue: Queue | null = null;

export function getExportQueue(): Queue | null {
  if (!isRedisAvailable()) return null;

  const connection = getRedis();
  if (!connection) return null;

  if (!exportQueue) {
    exportQueue = new Queue(QUEUE_NAME, {
      connection: connection as unknown as import("bullmq").ConnectionOptions,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    });
  }

  return exportQueue;
}

export async function addExportJob(jobId: string) {
  const queue = getExportQueue();
  if (!queue) {
    throw new Error("Redis queue not available");
  }
  await queue.add("process-export", { jobId }, { jobId });
}
