"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BullMqNotificationQueue = void 0;
const bullmq_1 = require("bullmq");
class BullMqNotificationQueue {
    queue;
    constructor(connection) {
        this.queue = new bullmq_1.Queue("conference-notifications", { connection });
    }
    async publishScheduleChanged(event) {
        await this.queue.add("schedule-changed", {
            ...event,
            oldStartsAt: event.oldStartsAt.toISOString(),
            oldEndsAt: event.oldEndsAt.toISOString(),
            newStartsAt: event.newStartsAt.toISOString(),
            newEndsAt: event.newEndsAt.toISOString(),
        });
    }
    async close() {
        await this.queue.close();
    }
}
exports.BullMqNotificationQueue = BullMqNotificationQueue;
