-- =====================================================
-- Custom Auth Schema (without Supabase Auth)
-- =====================================================

-- First, drop the trigger that depends on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Drop existing policies that reference auth.uid()
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "admin_select_all_profiles" ON public.profiles;

DROP POLICY IF EXISTS "clients_select" ON public.clients;
DROP POLICY IF EXISTS "clients_insert" ON public.clients;
DROP POLICY IF EXISTS "clients_update" ON public.clients;
DROP POLICY IF EXISTS "clients_delete" ON public.clients;

DROP POLICY IF EXISTS "categories_select" ON public.product_categories;
DROP POLICY IF EXISTS "categories_admin_insert" ON public.product_categories;
DROP POLICY IF EXISTS "categories_admin_update" ON public.product_categories;

DROP POLICY IF EXISTS "products_select" ON public.products;
DROP POLICY IF EXISTS "products_admin_insert" ON public.products;
DROP POLICY IF EXISTS "products_admin_update" ON public.products;

DROP POLICY IF EXISTS "spans_select" ON public.span_configurations;

DROP POLICY IF EXISTS "quotes_select" ON public.quotes;
DROP POLICY IF EXISTS "quotes_insert" ON public.quotes;
DROP POLICY IF EXISTS "quotes_update" ON public.quotes;
DROP POLICY IF EXISTS "quotes_delete" ON public.quotes;

DROP POLICY IF EXISTS "quote_items_select" ON public.quote_items;
DROP POLICY IF EXISTS "quote_items_insert" ON public.quote_items;
DROP POLICY IF EXISTS "quote_items_update" ON public.quote_items;
DROP POLICY IF EXISTS "quote_items_delete" ON public.quote_items;

DROP POLICY IF EXISTS "quote_spans_select" ON public.quote_spans;
DROP POLICY IF EXISTS "quote_spans_insert" ON public.quote_spans;
DROP POLICY IF EXISTS "quote_spans_update" ON public.quote_spans;
DROP POLICY IF EXISTS "quote_spans_delete" ON public.quote_spans;

DROP POLICY IF EXISTS "settings_select" ON public.settings;
DROP POLICY IF EXISTS "settings_admin_update" ON public.settings;

DROP POLICY IF EXISTS "invitations_admin_select" ON public.invitations;
DROP POLICY IF EXISTS "invitations_admin_insert" ON public.invitations;

-- Disable RLS temporarily for simpler access (will use server-side auth)
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.span_configurations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_spans DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations DISABLE ROW LEVEL SECURITY;

-- Modify profiles table to remove auth.users dependency
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.profiles ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- Add custom auth columns
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Modify clients table to remove auth.users dependency
ALTER TABLE public.clients DROP CONSTRAINT IF EXISTS clients_user_id_fkey;

-- Modify quotes table to remove auth.users dependency
ALTER TABLE public.quotes DROP CONSTRAINT IF EXISTS quotes_user_id_fkey;

-- Modify invitations table to remove auth.users dependency
ALTER TABLE public.invitations DROP CONSTRAINT IF EXISTS invitations_invited_by_fkey;

-- Add foreign key to profiles instead
ALTER TABLE public.clients ADD CONSTRAINT clients_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.quotes ADD CONSTRAINT quotes_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.invitations ADD CONSTRAINT invitations_invited_by_fkey 
  FOREIGN KEY (invited_by) REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Create sessions table
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for sessions
CREATE INDEX IF NOT EXISTS idx_sessions_token ON public.sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON public.sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- Add unique constraint on email if not exists
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_email_key;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_email_key UNIQUE (email);

-- Insert default admin user
INSERT INTO public.profiles (id, email, full_name, role, username, password_hash)
VALUES (
  uuid_generate_v4(),
  'admin@irri-ar.com',
  'Administrador',
  'admin',
  'admin',
  -- SHA-256 hash of 'admin123'
  '240be518fabd2724ddb6f04eeb9d5b5b4e8c78f1e0a5b2ff6e8d5b4a9e8c3b2a'
) ON CONFLICT (email) DO UPDATE SET 
  username = EXCLUDED.username,
  role = EXCLUDED.role;
