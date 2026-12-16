CREATE TABLE product_categories (
    id BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    UNIQUE (organization_id, name),
    UNIQUE (organization_id, id)
);

ALTER TABLE products ADD COLUMN category_id BIGINT;
ALTER TABLE products ADD CONSTRAINT fk_product_category_by_org
    FOREIGN KEY (organization_id, category_id)
    REFERENCES product_categories(organization_id, id);

INSERT INTO units (code, name, allows_fraction)
SELECT 'M', 'Metro', TRUE WHERE NOT EXISTS (SELECT 1 FROM units WHERE code = 'M');
INSERT INTO units (code, name, allows_fraction)
SELECT 'PC', 'Peça', FALSE WHERE NOT EXISTS (SELECT 1 FROM units WHERE code = 'PC');
