export interface Talk {
  id: string;
  conferenceId: string;
  roomId: string | null;
  startsAt: Date;
  endsAt: Date;
}

export interface ScheduleChangedEvent {
  conferenceId: string;
  talkId: string;
  organizerId: string;
  oldRoomId: string | null;
  newRoomId: string;
  oldStartsAt: Date;
  oldEndsAt: Date;
  newStartsAt: Date;
  newEndsAt: Date;
}

export type ScheduleChangeResult =
  | { ok: true; talk: Talk }
  | { ok: false; status: 400 | 404 | 409; message: string };
