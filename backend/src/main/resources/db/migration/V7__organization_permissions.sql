INSERT INTO permissions(name) VALUES
    ('ORGANIZATION_READ'), ('STOCK_HISTORY'), ('STOCK_COUNT'), ('PROPOSE_CHANGE'),
    ('APPROVE_CHANGE'), ('APPROVAL_REPORT'), ('PRODUCT_DISABLE'), ('SET_MINIMUM');

-- Explicit lists: newly introduced actions are denied by default.
INSERT INTO role_permissions(role_id, permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
WHERE (r.name IN ('OWNER', 'EMPLOYEE') AND p.name IN
       ('ORGANIZATION_READ', 'PRODUCT_READ', 'STOCK_ENTRY', 'STOCK_EXIT',
        'STOCK_HISTORY', 'STOCK_COUNT', 'PROPOSE_CHANGE'))
   OR (r.name = 'OWNER' AND p.name IN
       ('TEAM_MANAGE', 'SETTINGS_MANAGE', 'APPROVE_CHANGE', 'APPROVAL_REPORT',
        'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DISABLE', 'SET_MINIMUM'));
