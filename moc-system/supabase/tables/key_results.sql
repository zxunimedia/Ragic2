CREATE TABLE key_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL,
    objective VARCHAR(200) NOT NULL,
    key_result_code VARCHAR(20),
    key_result_desc TEXT NOT NULL,
    deadline DATE,
    status VARCHAR(20) DEFAULT '進行中' CHECK (status IN ('進行中',
    '已完成',
    '進度落後',
    '卡關')),
    execution_notes TEXT,
    budget_amount NUMERIC(15,2),
    actual_amount NUMERIC(15,2),
    report_month VARCHAR(10),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);