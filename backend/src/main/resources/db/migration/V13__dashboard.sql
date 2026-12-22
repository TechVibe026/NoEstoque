INSERT INTO permissions(name) VALUES ('DASHBOARD_READ');
INSERT INTO role_permissions(role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE r.name='OWNER' AND p.name='DASHBOARD_READ';

CREATE INDEX idx_dashboard_period ON stock_movements(organization_id, created_at DESC, id DESC);
