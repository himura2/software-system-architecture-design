CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  role VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS conferences (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  organizer_id UUID NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY,
  conference_id UUID NOT NULL REFERENCES conferences(id),
  name VARCHAR(120) NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  UNIQUE (conference_id, name)
);

CREATE TABLE IF NOT EXISTS talks (
  id UUID PRIMARY KEY,
  conference_id UUID NOT NULL REFERENCES conferences(id),
  room_id UUID REFERENCES rooms(id),
  speaker_id UUID NOT NULL REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  abstract TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  CHECK (starts_at < ends_at)
);

CREATE TABLE IF NOT EXISTS conference_participants (
  conference_id UUID NOT NULL REFERENCES conferences(id),
  participant_id UUID NOT NULL REFERENCES users(id),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conference_id, participant_id)
);

CREATE TABLE IF NOT EXISTS schedule_change_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conference_id UUID NOT NULL REFERENCES conferences(id),
  talk_id UUID NOT NULL REFERENCES talks(id),
  changed_by UUID NOT NULL REFERENCES users(id),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  old_starts_at TIMESTAMPTZ,
  new_starts_at TIMESTAMPTZ NOT NULL,
  old_room_id UUID REFERENCES rooms(id),
  new_room_id UUID REFERENCES rooms(id)
);

CREATE INDEX IF NOT EXISTS idx_talks_room_time
  ON talks(room_id, starts_at, ends_at);

INSERT INTO users (id, email, full_name, role) VALUES
('11111111-1111-4111-8111-111111111111', 'organizer@example.test', 'Demo Organizer', 'organizer'),
('22222222-2222-4222-8222-222222222222', 'speaker@example.test', 'Demo Speaker', 'speaker'),
('77777777-7777-4777-8777-777777777777', 'participant@example.test', 'Demo Participant', 'participant')
ON CONFLICT (id) DO NOTHING;

INSERT INTO conferences (id, title, description, starts_at, ends_at, organizer_id) VALUES
('33333333-3333-4333-8333-333333333333', 'Demo Conference', 'Test conference for Lab 3', '2030-05-20T09:00:00Z', '2030-05-20T18:00:00Z', '11111111-1111-4111-8111-111111111111')
ON CONFLICT (id) DO NOTHING;

INSERT INTO rooms (id, conference_id, name, capacity) VALUES
('44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333', 'Room A', 100),
('55555555-5555-4555-8555-555555555555', '33333333-3333-4333-8333-333333333333', 'Room B', 80)
ON CONFLICT (id) DO NOTHING;

INSERT INTO talks (id, conference_id, room_id, speaker_id, title, abstract, starts_at, ends_at) VALUES
('66666666-6666-4666-8666-666666666666', '33333333-3333-4333-8333-333333333333', '44444444-4444-4444-8444-444444444444', '22222222-2222-4222-8222-222222222222', 'Demo Talk', 'Talk used for schedule change demonstration', '2030-05-20T10:00:00Z', '2030-05-20T11:00:00Z')
ON CONFLICT (id) DO NOTHING;

INSERT INTO conference_participants (conference_id, participant_id)
VALUES ('33333333-3333-4333-8333-333333333333', '77777777-7777-4777-8777-777777777777')
ON CONFLICT DO NOTHING;
