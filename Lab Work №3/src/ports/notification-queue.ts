import { ScheduleChangedEvent } from "../domain/schedule";

export interface NotificationQueue {
  publishScheduleChanged(event: ScheduleChangedEvent): Promise<void>;
}
