CREATE TABLE project_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    payment_phase VARCHAR(20) NOT NULL,
    document_sent_date DATE,
    received_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);