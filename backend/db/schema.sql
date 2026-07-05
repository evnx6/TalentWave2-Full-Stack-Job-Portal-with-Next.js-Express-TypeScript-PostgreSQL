-- ============================================================
-- TalentWave — Skema utama
-- Jalankan: psql -d talentwave -f backend/db/schema.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE status_lamaran AS ENUM ('menunggu', 'diproses', 'interview', 'diterima', 'ditolak');

CREATE TABLE companies (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(150) NOT NULL,
  logo_url     TEXT,
  description  TEXT,
  website      VARCHAR(200),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          VARCHAR(20) NOT NULL DEFAULT 'pelamar', -- 'pelamar' | 'recruiter' | 'admin'
  company_id    UUID REFERENCES companies(id) ON DELETE SET NULL,
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE lowongan (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title          VARCHAR(200) NOT NULL,
  company_name   VARCHAR(150) NOT NULL,
  company_id     UUID REFERENCES companies(id) ON DELETE CASCADE,
  recruiter_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  location       VARCHAR(150) NOT NULL,
  category       VARCHAR(100) NOT NULL,
  job_type       VARCHAR(50)  NOT NULL, -- 'full-time' | 'part-time' | 'remote' | 'kontrak'
  salary_min     INTEGER,
  salary_max     INTEGER,
  description    TEXT NOT NULL,
  view_count     INTEGER NOT NULL DEFAULT 0,
  posting_status VARCHAR(20)  NOT NULL DEFAULT 'aktif', -- 'draft' | 'aktif' | 'ditutup'
  posted_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE lowongan_favorit (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lowongan_id UUID NOT NULL REFERENCES lowongan(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, lowongan_id)
);

CREATE TABLE lamaran (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lowongan_id      UUID NOT NULL REFERENCES lowongan(id) ON DELETE CASCADE,
  cv_url           TEXT NOT NULL,
  cv_original_name TEXT,
  cover_letter     TEXT NOT NULL,
  status           status_lamaran NOT NULL DEFAULT 'menunggu',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, lowongan_id)
);

-- Index untuk pencarian dan query umum
CREATE INDEX idx_lowongan_company   ON lowongan (company_id);
CREATE INDEX idx_lowongan_status    ON lowongan (posting_status);
CREATE INDEX idx_lowongan_fts       ON lowongan USING GIN (to_tsvector('simple', title || ' ' || company_name));
CREATE INDEX idx_lamaran_user       ON lamaran (user_id);
CREATE INDEX idx_lamaran_lowongan   ON lamaran (lowongan_id);
CREATE INDEX idx_favorit_user       ON lowongan_favorit (user_id);
CREATE INDEX idx_users_company      ON users (company_id);  