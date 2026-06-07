-- 00003_product_seo_fields.sql
-- V1.2 Migration: Rename meta fields to explicitly match requested SEO naming convention

ALTER TABLE public.products RENAME COLUMN meta_title TO seo_title;
ALTER TABLE public.products RENAME COLUMN meta_description TO seo_description;
ALTER TABLE public.products RENAME COLUMN keywords TO seo_keywords;

-- slug is already UNIQUE and NOT NULL per 00001_initial_schema.sql
