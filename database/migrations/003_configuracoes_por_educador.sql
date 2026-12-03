-- Configurações privadas por educador autenticado.
CREATE TABLE IF NOT EXISTS educator_settings (
  id BIGSERIAL PRIMARY KEY,
  owner_id TEXT NOT NULL UNIQUE,
  platform_profile JSONB NOT NULL DEFAULT '{"name":"TEIA","description":"Plataforma inteligente de aprendizagem inclusiva","institution":""}'::jsonb,
  preferences JSONB NOT NULL DEFAULT '{"notifications":true,"emailUpdates":false,"language":"pt-BR"}'::jsonb,
  accessibility JSONB NOT NULL DEFAULT '{"largeText":false,"highContrast":false,"reduceMotion":false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_educator_settings_owner ON educator_settings(owner_id);
