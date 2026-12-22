ALTER TABLE stock_movements DROP CONSTRAINT chk_stock_movements_type;
ALTER TABLE stock_movements ADD CONSTRAINT chk_stock_movements_type CHECK
    (movement_type IN ('ENTRY','EXIT','RETURN_IN','RETURN_OUT','ADJUSTMENT_IN','ADJUSTMENT_OUT',
                       'LOSS','COUNT_ADJUSTMENT'));

ALTER TABLE approvals ADD COLUMN request_key VARCHAR(80);
ALTER TABLE approvals ADD CONSTRAINT uq_approval_request_key UNIQUE (organization_id, request_key);
ALTER TABLE approvals ADD CONSTRAINT uq_approval_source UNIQUE (organization_id, id, entity_id);
ALTER TABLE stock_movements ADD CONSTRAINT uq_approved_movement UNIQUE (organization_id, id, product_id);

CREATE TABLE approval_requests (
    approval_id BIGINT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    location_id BIGINT NOT NULL,
    unit_id BIGINT NOT NULL REFERENCES units(id),
    quantity NUMERIC(15,3) NOT NULL CHECK (quantity >= 0),
    reference_balance NUMERIC(15,3) NOT NULL CHECK (reference_balance >= 0),
    reference_movement BIGINT NOT NULL,
    movement_id BIGINT UNIQUE,
    FOREIGN KEY (organization_id, approval_id, product_id)
        REFERENCES approvals(organization_id, id, entity_id) ON DELETE CASCADE,
    FOREIGN KEY (organization_id, product_id) REFERENCES products(organization_id, id),
    FOREIGN KEY (organization_id, location_id) REFERENCES locations(organization_id, id),
    FOREIGN KEY (organization_id, movement_id, product_id)
        REFERENCES stock_movements(organization_id, id, product_id)
);
CREATE INDEX idx_approval_queue ON approvals(organization_id, status, id);

-- The PRD allows managers to review their own stock requests, without owner reports.
INSERT INTO role_permissions(role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name='MANAGER' AND p.name IN
    ('PRODUCT_READ','STOCK_HISTORY','STOCK_COUNT','PROPOSE_CHANGE','APPROVE_CHANGE');
