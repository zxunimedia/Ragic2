CREATE TABLE project_implementation_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    location_type VARCHAR(20) CHECK (location_type IN ('原鄉',
    '都市')),
    location_detail TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);