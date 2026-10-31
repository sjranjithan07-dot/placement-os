CREATE TABLE institutions (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    aishe_code VARCHAR(30),
    branches JSONB NOT NULL DEFAULT '[]'::jsonb,
    contact_email VARCHAR(254),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX institutions_aishe_code_unique
    ON institutions (aishe_code) WHERE aishe_code IS NOT NULL;

CREATE TABLE cohorts (
    id UUID PRIMARY KEY,
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    name VARCHAR(160) NOT NULL,
    department VARCHAR(100) NOT NULL,
    batch_year INTEGER NOT NULL CHECK (batch_year BETWEEN 2000 AND 2200),
    section VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (institution_id, department, batch_year, section)
);

CREATE INDEX cohorts_institution_year_idx ON cohorts (institution_id, batch_year DESC);

CREATE TABLE cohort_students (
    cohort_id UUID NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (cohort_id, user_id)
);

CREATE INDEX cohort_students_user_idx ON cohort_students (user_id, cohort_id);

CREATE TABLE audit_events (
    id UUID PRIMARY KEY,
    actor_user_id TEXT NOT NULL,
    action VARCHAR(80) NOT NULL,
    resource_type VARCHAR(80) NOT NULL,
    resource_id TEXT NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX audit_events_resource_time_idx ON audit_events (resource_type, resource_id, occurred_at DESC);
