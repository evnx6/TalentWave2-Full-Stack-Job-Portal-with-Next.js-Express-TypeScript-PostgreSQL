-- Users
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'pelamar' CHECK (role IN ('pelamar','recruiter','admin')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Companies
CREATE TABLE companies (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name         TEXT NOT NULL,
  description  TEXT,
  website      TEXT,
  logo_url     TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Lowongan
CREATE TABLE lowongan (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  company_id     UUID REFERENCES companies(id) ON DELETE SET NULL,
  title          TEXT NOT NULL,
  location       TEXT NOT NULL,
  category       TEXT NOT NULL,
  job_type       TEXT NOT NULL DEFAULT 'full-time',
  salary_min     BIGINT,
  salary_max     BIGINT,
  description    TEXT,
  posting_status TEXT NOT NULL DEFAULT 'aktif' CHECK (posting_status IN ('draft','aktif','ditutup')),
  view_count     INT DEFAULT 0,
  posted_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Applications
CREATE TABLE applications (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users(id) ON DELETE CASCADE,
  lowongan_id      UUID REFERENCES lowongan(id) ON DELETE CASCADE,
  cv_url           TEXT NOT NULL,
  cv_original_name TEXT,
  cover_letter     TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu','diproses','interview','diterima','ditolak')),
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lowongan_id)
);

-- Favorites
CREATE TABLE favorites (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  lowongan_id UUID REFERENCES lowongan(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, lowongan_id)
);

-- Sample data
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin', 'admin@talentwave.com', '$2a$12$dummy', 'admin');