-- PostgreSQL schema for AI Health Report Translator

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE user_role AS ENUM ('ADMIN', 'PATIENT', 'DOCTOR');
CREATE TYPE report_type AS ENUM ('LAB_RESULT', 'IMAGING', 'DISCHARGE_SUMMARY', 'OTHER');
CREATE TYPE report_status AS ENUM ('DRAFT', 'UPLOADED', 'PROCESSING', 'COMPLETED', 'FAILED');
CREATE TYPE test_category AS ENUM ('BLOOD_CHEMISTRY', 'HEMATOLOGY', 'MICROBIOLOGY', 'IMAGING', 'PATHOLOGY', 'URINALYSIS', 'OTHER');
CREATE TYPE test_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED');
CREATE TYPE analysis_status AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');
CREATE TYPE question_status AS ENUM ('OPEN', 'ANSWERED', 'RESOLVED');
CREATE TYPE comparison_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT,
  full_name VARCHAR(255),
  role user_role NOT NULL DEFAULT 'PATIENT',
  is_active BOOLEAN NOT NULL DEFAULT true,
  google_id VARCHAR(255) UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  report_type report_type NOT NULL DEFAULT 'OTHER',
  filename VARCHAR(255),
  cloudinary_public_id TEXT,
  storage_url TEXT,
  source_language VARCHAR(20) NOT NULL DEFAULT 'en',
  target_language VARCHAR(20) NOT NULL DEFAULT 'en',
  status report_status NOT NULL DEFAULT 'UPLOADED',
  extracted_text TEXT,
  translated_text TEXT,
  summary TEXT,
  metadata JSONB,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE medical_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  category test_category NOT NULL DEFAULT 'OTHER',
  result TEXT,
  unit VARCHAR(50),
  reference_range VARCHAR(100),
  status test_status NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  analysis_type VARCHAR(100) NOT NULL DEFAULT 'translation',
  status analysis_status NOT NULL DEFAULT 'PENDING',
  model_used VARCHAR(100),
  prompt_text TEXT,
  result_text TEXT,
  confidence_score NUMERIC(5,4),
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE conversation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE doctor_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  question TEXT NOT NULL,
  answer TEXT,
  status question_status NOT NULL DEFAULT 'OPEN',
  asked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE report_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  target_report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  comparison_summary TEXT,
  status comparison_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(source_report_id, target_report_id)
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  report_id UUID REFERENCES reports(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  details JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_medical_tests_report_id ON medical_tests(report_id);
CREATE INDEX idx_medical_tests_category ON medical_tests(category);
CREATE INDEX idx_ai_analyses_report_id ON ai_analyses(report_id);
CREATE INDEX idx_ai_analyses_user_id ON ai_analyses(user_id);
CREATE INDEX idx_ai_analyses_status ON ai_analyses(status);
CREATE INDEX idx_conversation_history_report_id_created_at ON conversation_history(report_id, created_at);
CREATE INDEX idx_doctor_questions_report_id ON doctor_questions(report_id);
CREATE INDEX idx_doctor_questions_user_id ON doctor_questions(user_id);
CREATE INDEX idx_doctor_questions_status ON doctor_questions(status);
CREATE INDEX idx_report_comparisons_source_report_id ON report_comparisons(source_report_id);
CREATE INDEX idx_report_comparisons_target_report_id ON report_comparisons(target_report_id);
CREATE INDEX idx_report_comparisons_created_by_user_id ON report_comparisons(created_by_user_id);
CREATE INDEX idx_audit_logs_user_id_created_at ON audit_logs(user_id, created_at);
CREATE INDEX idx_audit_logs_report_id_created_at ON audit_logs(report_id, created_at);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
