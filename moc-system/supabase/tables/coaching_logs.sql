CREATE TABLE coaching_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    visit_date DATE NOT NULL,
    visit_method VARCHAR(50),
    attendees TEXT,
    focus_points TEXT,
    photos_url TEXT,
    full_record_url TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);