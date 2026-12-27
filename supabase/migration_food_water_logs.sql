-- Run this in Supabase SQL Editor (one time) to add food & water item logs.
-- Safe to run even if tables already exist.

CREATE TABLE IF NOT EXISTS food_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT NOT NULL,
  calories INTEGER,
  protein_g INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE food_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own food_logs" ON food_logs;
CREATE POLICY "Users manage own food_logs"
  ON food_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_food_logs_user_date ON food_logs(user_id, entry_date DESC);

CREATE TABLE IF NOT EXISTS water_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  amount_oz INTEGER NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE water_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own water_logs" ON water_logs;
CREATE POLICY "Users manage own water_logs"
  ON water_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_water_logs_user_date ON water_logs(user_id, entry_date DESC);

-- Optional: clean duplicate active habits with the same name (keeps oldest)
DELETE FROM habits a
USING habits b
WHERE a.user_id = b.user_id
  AND a.name = b.name
  AND a.is_active = true
  AND b.is_active = true
  AND a.created_at > b.created_at;
