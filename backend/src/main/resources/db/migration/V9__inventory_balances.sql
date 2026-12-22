-- Preserve identifiers and movement history from V4.
ALTER TABLE locations ADD CONSTRAINT uq_location_org_id UNIQUE (organization_id, id);
ALTER TABLE products ADD CONSTRAINT uq_product_org_id UNIQUE (organization_id, id);

-- V1 allows a single active location, including under concurrent creation.
ALTER TABLE locations ADD COLUMN active_org BIGINT GENERATED ALWAYS AS
    (CASE WHEN active THEN organization_id ELSE NULL END) ${generatedStorage};
ALTER TABLE locations ADD CONSTRAINT uq_active_location UNIQUE (active_org);

ALTER TABLE stock_balances ADD COLUMN organization_id BIGINT;
UPDATE stock_balances b SET organization_id =
    (SELECT organization_id FROM products p WHERE p.id = b.product_id);
ALTER TABLE stock_balances ALTER COLUMN organization_id SET NOT NULL;
ALTER TABLE stock_balances ADD CONSTRAINT fk_balance_product_org
    FOREIGN KEY (organization_id, product_id) REFERENCES products(organization_id, id) ON DELETE CASCADE;
ALTER TABLE stock_balances ADD CONSTRAINT fk_balance_location_org
    FOREIGN KEY (organization_id, location_id) REFERENCES locations(organization_id, id) ON DELETE CASCADE;
ALTER TABLE stock_movements ADD CONSTRAINT fk_movement_product_org
    FOREIGN KEY (organization_id, product_id) REFERENCES products(organization_id, id);
ALTER TABLE stock_movements ADD CONSTRAINT fk_movement_location_org
    FOREIGN KEY (organization_id, location_id) REFERENCES locations(organization_id, id);
