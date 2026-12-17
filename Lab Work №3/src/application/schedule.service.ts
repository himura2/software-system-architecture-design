import { isValidTimeRange } from "../domain/schedule-rules";
import { ScheduleChangeResult, ScheduleChangedEvent } from "../domain/schedule";
import { ScheduleRepository } from "../ports/schedule-repository";
import { NotificationQueue } from "../ports/notification-queue";

export class ScheduleService {
  constructor(
    private readonly repository: ScheduleRepository,
    private readonly notificationQueue: NotificationQueue,
  ) {}

  async changeSchedule(
    talkId: string,
    organizerId: string,
    roomId: string,
    startAt: Date,
    endAt: Date,
  ): Promise<ScheduleChangeResult> {
    if (!isValidTimeRange(startAt, endAt)) {
      return { ok: false, status: 400, message: "Invalid time range" };
    }

    const talk = await this.repository.findTalk(talkId);
    if (!talk) {
      return { ok: false, status: 404, message: "Talk not found" };
    }

    const conflict = await this.repository.hasConflict(roomId, startAt, endAt, talkId);
    if (conflict) {
      return { ok: false, status: 409, message: "Room is occupied in the selected time" };
    }

    const event: ScheduleChangedEvent = {
      conferenceId: talk.conferenceId,
      talkId,
      organizerId,
      oldRoomId: talk.roomId,
      newRoomId: roomId,
      oldStartsAt: talk.startsAt,
      oldEndsAt: talk.endsAt,
      newStartsAt: startAt,
      newEndsAt: endAt,
    };

    const updatedTalk = await this.repository.saveScheduleAndRecordChange(event);
    await this.notificationQueue.publishScheduleChanged(event);

    return { ok: true, talk: updatedTalk };
  }
}
