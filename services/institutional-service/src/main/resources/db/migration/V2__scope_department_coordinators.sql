CREATE TABLE institution_coordinators (
    institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    department VARCHAR(100) NOT NULL,
    assigned_by TEXT NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (institution_id, user_id)
);

CREATE INDEX institution_coordinators_user_idx
    ON institution_coordinators (user_id, institution_id);
