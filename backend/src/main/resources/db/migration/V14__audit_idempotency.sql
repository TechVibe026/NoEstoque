-- Existing domain rows retain the normalized fields used for replay comparisons.
CREATE TABLE idempotency_keys (
    organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    operation VARCHAR(24) NOT NULL CHECK (operation IN ('MOVEMENT','PROPOSAL','DECISION')),
    request_key VARCHAR(80) NOT NULL,
    actor_id BIGINT NOT NULL REFERENCES users(id),
    entity_id BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (organization_id, operation, request_key),
    UNIQUE (organization_id, operation, entity_id)
);

INSERT INTO idempotency_keys(organization_id,operation,request_key,actor_id,entity_id,created_at)
SELECT organization_id,'MOVEMENT',request_key,user_id,id,created_at FROM stock_movements
WHERE request_key IS NOT NULL AND user_id IS NOT NULL AND request_key NOT LIKE 'approval/%';

INSERT INTO idempotency_keys(organization_id,operation,request_key,actor_id,entity_id,created_at)
SELECT a.organization_id,'PROPOSAL',a.request_key,a.requested_by,a.id,a.created_at
FROM approvals a JOIN approval_requests r ON r.approval_id=a.id WHERE a.request_key IS NOT NULL;

INSERT INTO idempotency_keys(organization_id,operation,request_key,actor_id,entity_id,created_at)
SELECT a.organization_id,'DECISION',CAST(a.id AS VARCHAR(80)),a.reviewed_by,a.id,a.reviewed_at
FROM approvals a JOIN approval_requests r ON r.approval_id=a.id
WHERE a.reviewed_by IS NOT NULL AND a.reviewed_at IS NOT NULL AND a.status <> 'PENDING';

ALTER TABLE audit_logs ADD COLUMN correlation_id VARCHAR(36);
ALTER TABLE audit_logs ADD COLUMN membership_id BIGINT;
CREATE INDEX idx_audit_org_entity ON audit_logs(organization_id,entity_type,entity_id,id);
