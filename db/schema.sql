CREATE TABLE IF NOT EXISTS analytics_events (
 event_id uuid PRIMARY KEY,
 event_type text NOT NULL CHECK (event_type IN ('visit','download_click')),
 session_id uuid NOT NULL,
 occurred_at timestamptz NOT NULL DEFAULT now(),
 release_tag text CHECK (length(release_tag) <= 150)
);
CREATE INDEX IF NOT EXISTS analytics_events_time_idx ON analytics_events (occurred_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_type_idx ON analytics_events (event_type, occurred_at DESC);
CREATE INDEX IF NOT EXISTS analytics_events_session_time_idx ON analytics_events (session_id, occurred_at DESC);
