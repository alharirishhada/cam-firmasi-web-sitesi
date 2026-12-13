-- Drop existing tables so this file can be re-run from scratch
DROP TABLE IF EXISTS products, accessories, categories, services, projects,
  quotes, messages, faqs, site_content, site_settings, admins CASCADE;
DROP SEQUENCE IF EXISTS quote_ref_seq;

-- ========== Categories ==========
CREATE TABLE categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  kind        TEXT NOT NULL CHECK (kind IN ('product', 'accessory')),
  name        JSONB NOT NULL,              -- {"en": "...", "tr": "...", "ar": "..."}
  description JSONB NOT NULL DEFAULT '{}',
  image       TEXT NOT NULL DEFAULT '',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  visible     BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Products (glass) ==========
CREATE TABLE products (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug           TEXT NOT NULL UNIQUE,
  sku            TEXT NOT NULL,
  category       TEXT NOT NULL REFERENCES categories(slug) ON UPDATE CASCADE,
  name           JSONB NOT NULL,
  summary        JSONB NOT NULL DEFAULT '{}',
  description    JSONB NOT NULL DEFAULT '{}',
  images         TEXT[] NOT NULL DEFAULT '{}',
  specs          JSONB NOT NULL DEFAULT '[]',   -- [{"key": "thickness", "value": "10mm"}]
  finishes       TEXT[] NOT NULL DEFAULT '{}',
  thicknesses    INTEGER[] NOT NULL DEFAULT '{}',
  colors         TEXT[] NOT NULL DEFAULT '{}',
  applications   TEXT[] NOT NULL DEFAULT '{}',
  customizations TEXT[] NOT NULL DEFAULT '{}',
  featured       BOOLEAN NOT NULL DEFAULT false,
  status         TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Accessories ==========
CREATE TABLE accessories (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              TEXT NOT NULL UNIQUE,
  sku               TEXT NOT NULL,
  category          TEXT NOT NULL REFERENCES categories(slug) ON UPDATE CASCADE,
  name              JSONB NOT NULL,
  summary           JSONB NOT NULL DEFAULT '{}',
  description       JSONB NOT NULL DEFAULT '{}',
  images            TEXT[] NOT NULL DEFAULT '{}',
  specs             JSONB NOT NULL DEFAULT '[]',
  finishes          TEXT[] NOT NULL DEFAULT '{}',
  materials         TEXT[] NOT NULL DEFAULT '{}',
  glass_thicknesses INTEGER[] NOT NULL DEFAULT '{}',
  featured          BOOLEAN NOT NULL DEFAULT false,
  status            TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Services ==========
CREATE TABLE services (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT NOT NULL UNIQUE,
  icon         TEXT NOT NULL,
  name         JSONB NOT NULL,
  summary      JSONB NOT NULL DEFAULT '{}',
  description  JSONB NOT NULL DEFAULT '{}',
  capabilities JSONB NOT NULL DEFAULT '[]',     -- list of localized texts {en, tr, ar}
  image        TEXT NOT NULL DEFAULT '',
  sort_order   INTEGER NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Projects ==========
CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  title       JSONB NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('residential', 'commercial', 'office', 'interior')),
  location    JSONB NOT NULL DEFAULT '{}',
  year        INTEGER NOT NULL,
  client      TEXT NOT NULL DEFAULT '',
  area        TEXT NOT NULL DEFAULT '',
  summary     JSONB NOT NULL DEFAULT '{}',
  description JSONB NOT NULL DEFAULT '{}',
  materials   JSONB NOT NULL DEFAULT '[]',
  products    TEXT[] NOT NULL DEFAULT '{}',     -- slugs of products used in the project
  cover       TEXT NOT NULL DEFAULT '',
  gallery     TEXT[] NOT NULL DEFAULT '{}',
  featured    BOOLEAN NOT NULL DEFAULT false,
  status      TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Quote requests ==========
CREATE TABLE quotes (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference     TEXT NOT NULL UNIQUE,            -- request number, e.g. Q-2026-0001
  status        TEXT NOT NULL DEFAULT 'new'
                CHECK (status IN ('new', 'reviewing', 'quoted', 'won', 'closed')),
  data          JSONB NOT NULL,                  -- full form details (dimensions, customer, attachments...)
  internal_note TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Contact messages ==========
CREATE TABLE messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  subject    TEXT NOT NULL DEFAULT '',
  message    TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== FAQs ==========
CREATE TABLE faqs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grp        TEXT NOT NULL CHECK (grp IN ('products', 'orders', 'installation', 'general')),
  question   JSONB NOT NULL,
  answer     JSONB NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ========== Site content (single row) ==========
CREATE TABLE site_content (
  id                INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title        JSONB NOT NULL DEFAULT '{}',
  hero_intro        JSONB NOT NULL DEFAULT '{}',
  about_intro       JSONB NOT NULL DEFAULT '{}',
  announcement      JSONB NOT NULL DEFAULT '{}',
  show_announcement BOOLEAN NOT NULL DEFAULT false,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Company settings (single row) ==========
CREATE TABLE site_settings (
  id                       INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  company_name             TEXT NOT NULL DEFAULT '',
  legal_name               TEXT NOT NULL DEFAULT '',
  email                    TEXT NOT NULL DEFAULT '',
  phone                    TEXT NOT NULL DEFAULT '',
  whatsapp                 TEXT NOT NULL DEFAULT '',
  address                  JSONB NOT NULL DEFAULT '{}',
  hours                    JSONB NOT NULL DEFAULT '{}',
  map_url                  TEXT NOT NULL DEFAULT '',
  social                   JSONB NOT NULL DEFAULT '{}',  -- instagram, linkedin, facebook, youtube
  default_language         TEXT NOT NULL DEFAULT 'tr' CHECK (default_language IN ('en', 'tr', 'ar')),
  quote_notification_email TEXT NOT NULL DEFAULT '',
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========== Quote reference numbers ==========
-- A sequence gives each new quote a unique number, even when two requests arrive at the same time
CREATE SEQUENCE quote_ref_seq;

-- ========== Admin users ==========
CREATE TABLE admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,                 -- bcrypt hash, never the plain password
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
