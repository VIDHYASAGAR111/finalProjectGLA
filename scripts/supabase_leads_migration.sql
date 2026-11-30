-- ============================================================================
-- Non-Destructive Supabase SQL Migration for Centralized Multi-University Leads
-- Run in Supabase Dashboard -> SQL Editor (Safe: preserves all existing rows)
-- ============================================================================

-- 1. Safely add extended lead tracking columns to existing public.leads table
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS university_name TEXT DEFAULT 'GLA Online University';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS university_slug TEXT DEFAULT 'gla';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source_type TEXT DEFAULT 'website';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source_page TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source_url TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source_blog_title TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS source_blog_slug TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS form_name TEXT DEFAULT 'Website Enquiry Form';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS lead_status TEXT DEFAULT 'New';

-- Optional helpful indexes for multi-university filtering & newest-first sorting
CREATE INDEX IF NOT EXISTS idx_leads_website_source ON public.leads (website_source);
CREATE INDEX IF NOT EXISTS idx_leads_university_slug ON public.leads (university_slug);
CREATE INDEX IF NOT EXISTS idx_leads_source_type ON public.leads (source_type);
CREATE INDEX IF NOT EXISTS idx_leads_created_at_desc ON public.leads (created_at DESC);

-- 2. Enforce strict Row Level Security (RLS) on public.leads
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Remove overly broad public SELECT/UPDATE/DELETE policies if any exist
DROP POLICY IF EXISTS "Allow public read leads" ON public.leads;
DROP POLICY IF EXISTS "Public read leads" ON public.leads;
DROP POLICY IF EXISTS "Allow public lead inserts" ON public.leads;

-- Allow ONLY public INSERT with non-empty validated fields (no reading/updating/deleting)
CREATE POLICY "Allow validated public lead inserts"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(coalesce(name, ''))) >= 2
    AND char_length(trim(coalesce(phone, ''))) >= 10
    AND char_length(trim(coalesce(email, ''))) >= 5
  );

-- Note: Admin reading, status updates, and CSV exports run through your
-- authenticated backend server using SUPABASE_SERVICE_ROLE_KEY (which stays
-- strictly server-side in environment Secrets and never reaches browser JS).
