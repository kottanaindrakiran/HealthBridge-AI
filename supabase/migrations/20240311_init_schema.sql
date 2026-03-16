-- Enable Extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Patients Table
CREATE TABLE IF NOT EXISTS patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    age INT,
    gender TEXT,
    phone TEXT UNIQUE,
    district TEXT,
    state TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'
);

-- 2. Facilities (PHCs/Hospitals)
CREATE TABLE IF NOT EXISTS facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT, -- PHC, Hospital, Clinic
    district TEXT,
    state TEXT,
    phone TEXT,
    location GEOGRAPHY(POINT, 4326),
    metadata JSONB DEFAULT '{}'
);

-- 3. Consultations
CREATE TABLE IF NOT EXISTS consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID REFERENCES patients(id),
    language TEXT DEFAULT 'English',
    audio_url TEXT,
    transcript TEXT,
    symptoms JSONB, -- Structured symptoms
    image_url TEXT,
    image_analysis JSONB,
    urgency_level TEXT, -- EMERGENCY, HIGH, MODERATE, LOW
    possible_conditions TEXT[],
    recommendation TEXT,
    facility_id UUID REFERENCES facilities(id),
    asha_id UUID, -- Placeholder for ASHA assignment
    status TEXT DEFAULT 'WAITING', -- WAITING, CONFIRMED, RESPONDED
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Doctors
CREATE TABLE IF NOT EXISTS doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    specialty TEXT,
    phone TEXT,
    facility_id UUID REFERENCES facilities(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ASHA Workers
CREATE TABLE IF NOT EXISTS asha_workers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    district TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Medical Knowledge Table (RAG)
CREATE TABLE IF NOT EXISTS medical_knowledge (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT,
    source TEXT,
    embedding VECTOR(1024), -- Nova Multimodal Embeddings (size might vary, checking...)
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Symptom Clusters (Outbreak Tracking)
CREATE TABLE IF NOT EXISTS symptom_clusters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    symptom TEXT,
    district TEXT,
    case_count INT DEFAULT 1,
    location GEOGRAPHY(POINT, 4326),
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_facilities_location ON facilities USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_symptom_clusters_location ON symptom_clusters USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_medical_knowledge_embedding ON medical_knowledge USING hnsw (embedding vector_cosine_ops);

-- Update Consultations for lifecycle
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'ACTIVE';
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS doctor_reviewed BOOLEAN DEFAULT FALSE;
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS appointment_confirmed BOOLEAN DEFAULT FALSE;
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS reasoning_trace JSONB DEFAULT '{}';
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS ai_model_version JSONB DEFAULT '{}';
ALTER TABLE consultations ADD COLUMN IF NOT EXISTS confidence_breakdown JSONB DEFAULT '{}';

-- 10. Doctor Feedback Table
CREATE TABLE IF NOT EXISTS doctor_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consultation_id UUID REFERENCES consultations(id),
    ai_prediction JSONB,
    doctor_final_diagnosis TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Outbreak Alerts Table
CREATE TABLE IF NOT EXISTS outbreak_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    district TEXT,
    symptom TEXT,
    case_count INT,
    status TEXT DEFAULT 'PENDING',
    notified_officers BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Audit Trail Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event TEXT NOT NULL,
    consultation_id UUID,
    user_role TEXT, -- patient, doctor, system
    metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Consultation Analytics Table
CREATE TABLE IF NOT EXISTS consultation_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consultation_id UUID REFERENCES consultations(id),
    symptom_category TEXT,
    district TEXT,
    urgency_level TEXT,
    processing_time_ms INT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Vector Search Function
CREATE OR REPLACE FUNCTION match_medical_knowledge (
  query_embedding VECTOR(1024),
  match_threshold FLOAT,
  match_count INT
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  source TEXT,
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    mk.id,
    mk.content,
    mk.source,
    1 - (mk.embedding <=> query_embedding) AS similarity
  FROM medical_knowledge mk
  WHERE 1 - (mk.embedding <=> query_embedding) > match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
END;
$$;

-- 9. Nearest Facility Lookup
CREATE OR REPLACE FUNCTION find_nearest_facility (
  lat FLOAT,
  lng FLOAT
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  distance_meters FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    f.id,
    f.name,
    ST_Distance(f.location, ST_SetSRID(ST_Point(lng, lat), 4326)::geography) AS distance_meters
  FROM facilities f
  ORDER BY f.location <-> ST_SetSRID(ST_Point(lng, lat), 4326)::geography
  LIMIT 1;
END;
$$;
