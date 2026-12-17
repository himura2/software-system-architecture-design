import { Pool } from "pg";
import { ScheduleChangedEvent, Talk } from "../domain/schedule";
import { ScheduleRepository } from "../ports/schedule-repository";

export class PostgresScheduleRepository implements ScheduleRepository {
  constructor(private readonly pool: Pool) {}

  async findTalk(talkId: string): Promise<Talk | null> {
    const result = await this.pool.query(
      `SELECT id, conference_id, room_id, starts_at, ends_at
       FROM talks WHERE id = $1`,
      [talkId],
    );
    if (result.rowCount === 0) return null;
    const row = result.rows[0];
    return {
      id: row.id,
      conferenceId: row.conference_id,
      roomId: row.room_id,
      startsAt: new Date(row.starts_at),
      endsAt: new Date(row.ends_at),
    };
  }

  async hasConflict(
    roomId: string, startAt: Date, endAt: Date, excludedTalkId: string,
  ): Promise<boolean> {
    const result = await this.pool.query(
      `SELECT 1 FROM talks
       WHERE room_id = $1 AND id <> $4
         AND starts_at < $3 AND ends_at > $2
       LIMIT 1`,
      [roomId, startAt, endAt, excludedTalkId],
    );
    return (result.rowCount ?? 0) > 0;
  }

  async saveScheduleAndRecordChange(event: ScheduleChangedEvent): Promise<Talk> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `UPDATE talks
         SET room_id = $2, starts_at = $3, ends_at = $4
         WHERE id = $1
         RETURNING id, conference_id, room_id, starts_at, ends_at`,
        [event.talkId, event.newRoomId, event.newStartsAt, event.newEndsAt],
      );
      if (result.rowCount === 0) {
        throw new Error("Talk not found while saving schedule");
      }

      await client.query(
        `INSERT INTO schedule_change_events
         (conference_id, talk_id, changed_by, old_starts_at, new_starts_at, old_room_id, new_room_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          event.conferenceId, event.talkId, event.organizerId,
          event.oldStartsAt, event.newStartsAt, event.oldRoomId, event.newRoomId,
        ],
      );
      await client.query("COMMIT");

      const row = result.rows[0];
      return {
        id: row.id,
        conferenceId: row.conference_id,
        roomId: row.room_id,
        startsAt: new Date(row.starts_at),
        endsAt: new Date(row.ends_at),
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}
