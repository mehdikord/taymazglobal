export const PAGE_CONTENT_SLUGS = ["about"] as const;

export type PageContentSlug = (typeof PAGE_CONTENT_SLUGS)[number];
