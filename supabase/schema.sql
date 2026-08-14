-- ============================================================
-- Supabase Schema for Mezon English Exam App
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum Types
DO $$ BEGIN
    CREATE TYPE section_enum AS ENUM ('grammar', 'vocabulary', 'reading');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE difficulty_enum AS ENUM ('easy', 'medium', 'hard');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE attempt_status_enum AS ENUM ('in_progress', 'submitted', 'abandoned');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE result_status_enum AS ENUM ('none', 'partial', 'full');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mezon_id TEXT UNIQUE NOT NULL,
    mezon_username TEXT,
    display_name TEXT,
    avatar_url TEXT,
    clan_member BOOLEAN DEFAULT FALSE,
    clan_joined_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section section_enum NOT NULL,
    difficulty difficulty_enum NOT NULL,
    question_text TEXT NOT NULL,
    reading_passage TEXT,
    options JSONB NOT NULL,
    correct_option_id TEXT NOT NULL,
    explanation TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Attempts Table
CREATE TABLE IF NOT EXISTS attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    status attempt_status_enum DEFAULT 'in_progress',
    result_status result_status_enum DEFAULT 'none',
    started_at TIMESTAMPTZ DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    time_limit_seconds INT DEFAULT 900,
    raw_score INT,
    weighted_score INT,
    max_weighted_score INT DEFAULT 57,
    cefr_level TEXT,
    skill_scores JSONB,
    unlocked BOOLEAN DEFAULT FALSE,
    unlocked_at TIMESTAMPTZ,
    question_ids UUID[] NOT NULL
);

-- 4. Answers Table
CREATE TABLE IF NOT EXISTS answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id UUID REFERENCES attempts(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    selected_option_id TEXT,
    is_correct BOOLEAN,
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_attempt_question UNIQUE(attempt_id, question_id)
);

-- 5. Clan Membership Cache
CREATE TABLE IF NOT EXISTS clan_membership_cache (
    mezon_id TEXT PRIMARY KEY,
    clan_id TEXT NOT NULL,
    is_member BOOLEAN NOT NULL,
    checked_at TIMESTAMPTZ DEFAULT NOW(),
    source TEXT DEFAULT 'verify_api'
);

-- Indices
CREATE INDEX IF NOT EXISTS idx_attempts_user_id ON attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_answers_attempt_id ON answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_questions_section ON questions(section, active);
