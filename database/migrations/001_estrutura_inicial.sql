-- Estrutura inicial do banco PostgreSQL da plataforma TEIA.
-- Execute este arquivo no editor SQL do banco Neon antes de usar as rotas.

CREATE TABLE IF NOT EXISTS educators (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  role VARCHAR(120) NOT NULL DEFAULT '',
  institution VARCHAR(180) NOT NULL DEFAULT '',
  email VARCHAR(254) NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS students (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  age VARCHAR(30) NOT NULL DEFAULT '',
  class_name VARCHAR(120) NOT NULL DEFAULT '',
  institution VARCHAR(180) NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Relaciona um estudante a um educador responsável, sem obrigar o vínculo.
CREATE TABLE IF NOT EXISTS learning_profiles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  educator_id BIGINT NOT NULL REFERENCES educators(id) ON DELETE CASCADE,
  learning_preferences TEXT NOT NULL DEFAULT '',
  support_strategies TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT learning_profiles_student_educator_unique UNIQUE (student_id, educator_id)
);

CREATE INDEX IF NOT EXISTS idx_students_name ON students (LOWER(name));
CREATE INDEX IF NOT EXISTS idx_educators_name ON educators (LOWER(name));
CREATE INDEX IF NOT EXISTS idx_learning_profiles_student ON learning_profiles (student_id);
CREATE INDEX IF NOT EXISTS idx_learning_profiles_educator ON learning_profiles (educator_id);
