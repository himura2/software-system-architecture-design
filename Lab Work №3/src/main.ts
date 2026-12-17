import "dotenv/config";
import { Pool } from "pg";
import { createScheduleServer } from "./api/schedule.controller";
import { ScheduleService } from "./application/schedule.service";
import { BullMqNotificationQueue } from "./infrastructure/bullmq-notification.queue";
import { PostgresScheduleRepository } from "./infrastructure/postgres-schedule.repository";

const port = Number(process.env.PORT ?? 3000);
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const repository = new PostgresScheduleRepository(pool);
const notificationQueue = new BullMqNotificationQueue({
  host: process.env.REDIS_HOST ?? "127.0.0.1",
  port: Number(process.env.REDIS_PORT ?? 6379),
});
const service = new ScheduleService(repository, notificationQueue);
const server = createScheduleServer(service);

server.listen(port, () => {
  console.log(`Conference Management API listening on http://localhost:${port}`);
});

async function shutdown() {
  server.close();
  await notificationQueue.close();
  await pool.end();
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
