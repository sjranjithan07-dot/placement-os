CREATE TABLE placement_offers (
    id UUID PRIMARY KEY,
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    drive_id UUID REFERENCES placement_drives(id) ON DELETE SET NULL,
    student_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    student_name VARCHAR(150) NOT NULL,
    student_email VARCHAR(254) NOT NULL,
    department VARCHAR(100) NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    role_title VARCHAR(150) NOT NULL,
    ctc_lpa NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    offer_type VARCHAR(50) NOT NULL DEFAULT 'ON_CAMPUS',
    verification_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    verified_by TEXT,
    verified_at TIMESTAMPTZ,
    verification_notes TEXT,
    joining_date DATE,
    offer_letter_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX placement_offers_inst_status_idx
    ON placement_offers (institution_id, verification_status, created_at DESC);

CREATE INDEX placement_offers_student_idx
    ON placement_offers (student_id, created_at DESC);
