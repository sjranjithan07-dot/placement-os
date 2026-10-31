CREATE TABLE placement_drives (
    id UUID PRIMARY KEY,
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    company_name VARCHAR(150) NOT NULL,
    role_title VARCHAR(150) NOT NULL,
    job_description TEXT,
    package_lpa NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    min_cgpa NUMERIC(4, 2) NOT NULL DEFAULT 0.00,
    eligible_departments JSONB NOT NULL DEFAULT '[]'::jsonb,
    application_deadline TIMESTAMPTZ NOT NULL,
    drive_date TIMESTAMPTZ,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX placement_drives_inst_status_idx
    ON placement_drives (institution_id, status, application_deadline DESC);

CREATE TABLE drive_applications (
    id UUID PRIMARY KEY,
    drive_id UUID NOT NULL REFERENCES placement_drives(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    student_name VARCHAR(150) NOT NULL,
    student_email VARCHAR(254) NOT NULL,
    department VARCHAR(100) NOT NULL,
    cgpa NUMERIC(4, 2) NOT NULL DEFAULT 0.00,
    resume_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'APPLIED',
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (drive_id, student_id)
);

CREATE INDEX drive_applications_drive_idx
    ON drive_applications (drive_id, status, applied_at DESC);
CREATE INDEX drive_applications_student_idx
    ON drive_applications (student_id, applied_at DESC);
