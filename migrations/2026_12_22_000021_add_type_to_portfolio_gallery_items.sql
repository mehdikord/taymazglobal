-- ============================================================
-- 000021: افزودن نوع رسانه (تصویر/ویدیو) به گالری نمونه‌کارها
-- ============================================================

-- UP

ALTER TABLE portfolio_gallery_items
    ADD COLUMN type ENUM ('image', 'video') NOT NULL DEFAULT 'image' AFTER portfolio_item_id;

-- DOWN

ALTER TABLE portfolio_gallery_items
    DROP COLUMN type;
