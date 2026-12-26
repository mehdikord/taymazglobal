-- ============================================================
-- 000022: مدیریت صفحات (pages, page_translations)
-- ============================================================

-- UP

CREATE TABLE pages (
    id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    slug       VARCHAR(255)    NOT NULL,
    is_active  BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL DEFAULT NULL,
    updated_at TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE INDEX pages_slug_unique (slug)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE page_translations (
    id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    page_id    BIGINT UNSIGNED NOT NULL,
    locale     ENUM ('fa','en','tr','ru') NOT NULL,
    content    LONGTEXT        NULL,
    created_at TIMESTAMP NULL DEFAULT NULL,
    updated_at TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE INDEX page_translations_page_locale_unique (page_id, locale),
    INDEX page_translations_locale_index (locale),
    CONSTRAINT page_translations_page_id_foreign
        FOREIGN KEY (page_id) REFERENCES pages (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

INSERT INTO pages (slug, is_active, created_at, updated_at)
VALUES ('about', TRUE, NOW(), NOW());

-- DOWN

DROP TABLE IF EXISTS page_translations;
DROP TABLE IF EXISTS pages;
