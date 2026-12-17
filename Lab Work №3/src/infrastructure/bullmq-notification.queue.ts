import { Queue } from "bullmq";
import { ScheduleChangedEvent } from "../domain/schedule";
import { NotificationQueue } from "../ports/notification-queue";

export class BullMqNotificationQueue implements NotificationQueue {
  private readonly queue: Queue;

  constructor(connection: { host: string; port: number }) {
    this.queue = new Queue("conference-notifications", { connection });
  }

  async publishScheduleChanged(event: ScheduleChangedEvent): Promise<void> {
    await this.queue.add("schedule-changed", {
      ...event,
      oldStartsAt: event.oldStartsAt.toISOString(),
      oldEndsAt: event.oldEndsAt.toISOString(),
      newStartsAt: event.newStartsAt.toISOString(),
      newEndsAt: event.newEndsAt.toISOString(),
    });
  }

  async close(): Promise<void> {
    await this.queue.close();
  }
}
