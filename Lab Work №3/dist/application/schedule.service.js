"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleService = void 0;
const schedule_rules_1 = require("../domain/schedule-rules");
class ScheduleService {
    repository;
    notificationQueue;
    constructor(repository, notificationQueue) {
        this.repository = repository;
        this.notificationQueue = notificationQueue;
    }
    async changeSchedule(talkId, organizerId, roomId, startAt, endAt) {
        if (!(0, schedule_rules_1.isValidTimeRange)(startAt, endAt)) {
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
        const event = {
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
exports.ScheduleService = ScheduleService;
