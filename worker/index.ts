/**
 * BullMQ worker for background export jobs.
 * Run: npm run worker
 * Requires: DATABASE_URL, REDIS_URL
 */
import { Worker } from "bullmq";
import IORedis from "ioredis";
import { exportService } from "../src/server/services/export.service";

const QUEUE_NAME = "export-jobs";

async function main() {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    console.error("REDIS_URL is required for the worker");
    process.exit(1);
  }

  const connection = new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
  });

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const { jobId } = job.data as { jobId: string };
      console.log(`[Worker] Processing export ${jobId}`);
      await exportService.processExportJob(jobId);
      console.log(`[Worker] Completed export ${jobId}`);
    },
    {
      connection: connection as unknown as import("bullmq").ConnectionOptions,
      concurrency: 2,
    }
  );

  worker.on("failed", (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err);
  });

  console.log("[Worker] Export worker started");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
