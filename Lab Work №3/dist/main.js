"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const pg_1 = require("pg");
const schedule_controller_1 = require("./api/schedule.controller");
const schedule_service_1 = require("./application/schedule.service");
const bullmq_notification_queue_1 = require("./infrastructure/bullmq-notification.queue");
const postgres_schedule_repository_1 = require("./infrastructure/postgres-schedule.repository");
const port = Number(process.env.PORT ?? 3000);
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const repository = new postgres_schedule_repository_1.PostgresScheduleRepository(pool);
const notificationQueue = new bullmq_notification_queue_1.BullMqNotificationQueue({
    host: process.env.REDIS_HOST ?? "127.0.0.1",
    port: Number(process.env.REDIS_PORT ?? 6379),
});
const service = new schedule_service_1.ScheduleService(repository, notificationQueue);
const server = (0, schedule_controller_1.createScheduleServer)(service);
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
