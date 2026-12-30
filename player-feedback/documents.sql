-- Additive migration, retains all existing accounts, surveys and feedback.
CREATE TABLE IF NOT EXISTS feedback_documents (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
 category text NOT NULL DEFAULT 'Allgemein' CHECK (char_length(category) BETWEEN 1 AND 80),
 file_name text NOT NULL CHECK (char_length(file_name) BETWEEN 1 AND 200),
 pdf bytea NOT NULL,
 size_bytes int NOT NULL CHECK (size_bytes BETWEEN 1 AND 8388608),
 created_at timestamptz NOT NULL DEFAULT now(),
 archived_at timestamptz
);
CREATE TABLE IF NOT EXISTS feedback_document_reads (
 document_id uuid NOT NULL REFERENCES feedback_documents(id),
 player_id uuid NOT NULL REFERENCES feedback_players(id),
 opened_at timestamptz NOT NULL DEFAULT now(),
 last_opened_at timestamptz NOT NULL DEFAULT now(),
 active_seconds int NOT NULL DEFAULT 0 CHECK (active_seconds >= 0),
 confirmed_at timestamptz,
 viewer_id text,
 last_tick timestamptz,
 PRIMARY KEY(document_id,player_id)
);
CREATE INDEX IF NOT EXISTS feedback_documents_active_idx ON feedback_documents (created_at DESC) WHERE archived_at IS NULL;
