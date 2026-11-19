-- ============================================================
-- 000019: دسته‌بندی تو در تو برای محصولات (product_categories.parent_id)
-- نوع parent_id از نوع ستون id خوانده می‌شود تا با BIGINT و BIGINT UNSIGNED سازگار باشد.
-- ============================================================

-- UP

SET @pc_id_type := (
    SELECT COLUMN_TYPE FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'product_categories' AND COLUMN_NAME = 'id'
);
SET @pc_sql := CONCAT('ALTER TABLE product_categories ADD COLUMN parent_id ', @pc_id_type, ' NULL DEFAULT NULL AFTER id');
PREPARE pc_stmt FROM @pc_sql;
EXECUTE pc_stmt;
DEALLOCATE PREPARE pc_stmt;

ALTER TABLE product_categories
    ADD INDEX product_categories_parent_id_index (parent_id),
    ADD CONSTRAINT product_categories_parent_id_foreign
        FOREIGN KEY (parent_id) REFERENCES product_categories (id) ON DELETE RESTRICT;

-- DOWN

ALTER TABLE product_categories DROP FOREIGN KEY product_categories_parent_id_foreign;
ALTER TABLE product_categories DROP INDEX product_categories_parent_id_index;
ALTER TABLE product_categories DROP COLUMN parent_id;
