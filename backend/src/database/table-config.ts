import { getPostgresPool } from "./postgres.client";

/**
 * Development bootstrap schema. It is idempotent and creates no filesystem
 * artifacts. In production, provision the same schema through your normal
 * database deployment process before enabling the API.
 */
export async function ensureDatabaseSchema(): Promise<void> {
  const pool = await getPostgresPool();
  await pool.query("BEGIN");
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        email TEXT UNIQUE,
        display_name TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS memories (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        summary TEXT,
        extracted JSONB NOT NULL DEFAULT '{}'::jsonb,
        source_reference TEXT,
        requires_review BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS memories_user_created_idx
        ON memories(user_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS memory_media (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        memory_id UUID REFERENCES memories(id) ON DELETE CASCADE,
        object_key TEXT NOT NULL UNIQUE,
        media_type TEXT NOT NULL,
        content_type TEXT NOT NULL,
        original_name TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS traditions (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        occasion TEXT,
        content JSONB NOT NULL DEFAULT '{}'::jsonb,
        status TEXT NOT NULL DEFAULT 'draft'
          CHECK (status IN ('draft','pending_review','approved','archived')),
        uncertainties JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS tradition_sources (
        tradition_id UUID NOT NULL REFERENCES traditions(id) ON DELETE CASCADE,
        memory_id UUID NOT NULL REFERENCES memories(id) ON DELETE CASCADE,
        PRIMARY KEY (tradition_id, memory_id)
      );
      CREATE TABLE IF NOT EXISTS occasions (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        occurs_on DATE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS plans (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        tradition_id UUID REFERENCES traditions(id) ON DELETE SET NULL,
        occasion_id UUID REFERENCES occasions(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        content JSONB NOT NULL DEFAULT '{}'::jsonb,
        status TEXT NOT NULL DEFAULT 'pending_review'
          CHECK (status IN ('pending_review','approved','archived')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
        tradition_id UUID REFERENCES traditions(id) ON DELETE SET NULL,
        occasion_id UUID REFERENCES occasions(id) ON DELETE SET NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        due_at TIMESTAMPTZ,
        status TEXT NOT NULL DEFAULT 'todo'
          CHECK (status IN ('todo','in_progress','done','cancelled')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS tasks_user_due_idx ON tasks(user_id, due_at);
      CREATE TABLE IF NOT EXISTS plan_tasks (
        plan_id UUID NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
        task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        position INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (plan_id, task_id)
      );
    `);
    await pool.query("COMMIT");
  } catch (error) {
    await pool.query("ROLLBACK");
    throw error;
  }
}
