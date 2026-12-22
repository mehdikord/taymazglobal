-- ============================================================
-- 000020: وضعیت بهینه‌سازی و متادیتای تصاویر در کتابخانه رسانه
-- ============================================================

-- UP

ALTER TABLE media_items
    ADD COLUMN optimization_status ENUM ('pending', 'processing', 'ready', 'failed') NOT NULL DEFAULT 'ready' AFTER mime_type,
    ADD COLUMN original_size_bytes BIGINT UNSIGNED NULL AFTER size_bytes,
    ADD COLUMN width INT UNSIGNED NULL AFTER original_size_bytes,
    ADD COLUMN height INT UNSIGNED NULL AFTER width,
    ADD COLUMN optimized_at TIMESTAMP NULL DEFAULT NULL AFTER uploaded_by_id,
    ADD INDEX media_items_optimization_status_index (optimization_status);

-- DOWN

ALTER TABLE media_items
    DROP INDEX media_items_optimization_status_index,
    DROP COLUMN optimized_at,
    DROP COLUMN height,
    DROP COLUMN width,
    DROP COLUMN original_size_bytes,
    DROP COLUMN optimization_status;
