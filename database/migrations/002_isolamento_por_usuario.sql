-- Isolamento dos registros por conta autenticada (Clerk).
-- Registros existentes permanecem com owner_id NULL até serem atribuídos
-- explicitamente ao primeiro usuário responsável após a implantação.
ALTER TABLE students ADD COLUMN IF NOT EXISTS owner_id TEXT;
ALTER TABLE educators ADD COLUMN IF NOT EXISTS owner_id TEXT;
ALTER TABLE learning_profiles ADD COLUMN IF NOT EXISTS owner_id TEXT;

CREATE INDEX IF NOT EXISTS idx_students_owner_created ON students (owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_educators_owner_created ON educators (owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_learning_profiles_owner_updated ON learning_profiles (owner_id, updated_at DESC);
