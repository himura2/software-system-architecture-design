import { ScheduleChangedEvent, Talk } from "../domain/schedule";

export interface ScheduleRepository {
  findTalk(talkId: string): Promise<Talk | null>;
  hasConflict(roomId: string, startAt: Date, endAt: Date, excludedTalkId: string): Promise<boolean>;
  saveScheduleAndRecordChange(event: ScheduleChangedEvent): Promise<Talk>;
}
