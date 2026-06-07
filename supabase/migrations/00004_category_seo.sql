-- 00004_category_seo.sql
-- V1.3 Migration: Add explicit SEO fields to categories table for optimized routing

ALTER TABLE public.categories
ADD COLUMN seo_title TEXT,
ADD COLUMN seo_description TEXT;
