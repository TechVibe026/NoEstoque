ALTER TABLE stock_movements DROP CONSTRAINT chk_stock_movements_type;
ALTER TABLE stock_movements ADD CONSTRAINT chk_stock_movements_type CHECK
    (movement_type IN ('ENTRY','EXIT','RETURN_IN','RETURN_OUT','ADJUSTMENT_IN','ADJUSTMENT_OUT'));
ALTER TABLE stock_movements ADD COLUMN request_key VARCHAR(80);
ALTER TABLE stock_movements ADD COLUMN occurred_at TIMESTAMPTZ;
ALTER TABLE stock_movements ADD CONSTRAINT uq_stock_request UNIQUE (organization_id, request_key);
ALTER TABLE stock_movements ADD CONSTRAINT uq_movement_item_source UNIQUE (id, product_id, quantity);
ALTER TABLE stock_movements ADD CONSTRAINT chk_return_reason CHECK (
    (movement_type <> 'RETURN_IN' OR (reason IS NOT NULL AND reason='CUSTOMER_RETURN_USABLE'))
    AND (movement_type <> 'RETURN_OUT' OR (reason IS NOT NULL AND reason='SUPPLIER_RETURN'))
);

-- V1: one item per movement. Preserve V4 readers and prevent inconsistent copies.
CREATE TABLE stock_movement_items (
    movement_id BIGINT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    quantity NUMERIC(15,3) NOT NULL,
    balance_before NUMERIC(15,3),
    balance_after NUMERIC(15,3),
    FOREIGN KEY (movement_id, product_id, quantity)
        REFERENCES stock_movements(id, product_id, quantity),
    CHECK ((balance_before IS NULL AND balance_after IS NULL) OR
           (balance_before IS NOT NULL AND balance_after IS NOT NULL AND
            balance_before >= 0 AND balance_after >= 0 AND
            ABS(balance_after - balance_before) = quantity))
);

-- No historical snapshots were recorded before V10.
INSERT INTO stock_movement_items(movement_id, product_id, quantity)
SELECT id, product_id, quantity FROM stock_movements;
CREATE INDEX idx_movement_history ON stock_movements(organization_id, product_id, id);
