CREATE FUNCTION reject_stock_history_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Confirmed stock history is immutable' USING ERRCODE = '23514';
END;
$$;

CREATE TRIGGER immutable_movement BEFORE UPDATE OR DELETE ON stock_movements
FOR EACH ROW EXECUTE FUNCTION reject_stock_history_change();
CREATE TRIGGER immutable_item BEFORE UPDATE OR DELETE ON stock_movement_items
FOR EACH ROW EXECUTE FUNCTION reject_stock_history_change();
