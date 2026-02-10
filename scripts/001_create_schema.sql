-- =====================================================
-- IRRI-AR Quotation System - Database Schema
-- =====================================================

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. USER PROFILES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  company_name TEXT,
  phone TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "admin_select_all_profiles" ON public.profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 2. CLIENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  cuit TEXT,
  address TEXT,
  city TEXT,
  province TEXT,
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "clients_select" ON public.clients FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "clients_insert" ON public.clients FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "clients_update" ON public.clients FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "clients_delete" ON public.clients FOR DELETE USING (auth.uid() IS NOT NULL);

-- =====================================================
-- 3. PRODUCT CATEGORIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.product_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  name_es TEXT NOT NULL,
  name_en TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "categories_select" ON public.product_categories FOR SELECT USING (true);
CREATE POLICY "categories_admin_insert" ON public.product_categories FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "categories_admin_update" ON public.product_categories FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 4. PRODUCTS TABLE (Lista 9500P & Lista Sprinkler)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.product_categories(id) ON DELETE SET NULL,
  part_number TEXT NOT NULL,
  description_es TEXT NOT NULL,
  description_en TEXT,
  list_price_usd DECIMAL(12,2) NOT NULL DEFAULT 0,
  dealer_discount DECIMAL(5,2) DEFAULT 25.00,
  unit TEXT DEFAULT 'EA',
  is_active BOOLEAN DEFAULT true,
  specifications JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products_select" ON public.products FOR SELECT USING (true);
CREATE POLICY "products_admin_insert" ON public.products FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "products_admin_update" ON public.products FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 5. SPAN CONFIGURATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.span_configurations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  length_m DECIMAL(8,2) NOT NULL,
  length_ft DECIMAL(8,2) NOT NULL,
  diameter TEXT NOT NULL,
  outlets INTEGER NOT NULL,
  spacing_m DECIMAL(6,2),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.span_configurations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "spans_select" ON public.span_configurations FOR SELECT USING (true);

-- =====================================================
-- 6. QUOTES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_number TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  
  -- Equipment configuration
  equipment_type TEXT DEFAULT 'fixed' CHECK (equipment_type IN ('fixed', 'mobile')),
  pyramid_size TEXT DEFAULT '8-5/8' CHECK (pyramid_size IN ('6-5/8', '8-5/8')),
  mobility_type TEXT CHECK (mobility_type IN ('skids', '3W', '4W')),
  control_panel TEXT DEFAULT 'FieldVISION',
  telemetry TEXT,
  alignment_type TEXT DEFAULT 'long' CHECK (alignment_type IN ('long', 'cable')),
  sprinkler_type TEXT DEFAULT 'I-Wob',
  end_gun TEXT,
  wheel_size TEXT DEFAULT '14.9x24',
  connection_kit TEXT CHECK (connection_kit IN ('6"', '8"', 'none')),
  
  -- Calculated values
  total_length_m DECIMAL(10,2),
  total_length_ft DECIMAL(10,2),
  area_under_structure_ha DECIMAL(10,2),
  area_under_gun_ha DECIMAL(10,2),
  total_area_ha DECIMAL(10,2),
  flow_rate_m3h DECIMAL(10,2),
  flow_rate_lps DECIMAL(10,2),
  flow_rate_gpm DECIMAL(10,2),
  pressure_m DECIMAL(8,2),
  pressure_psi DECIMAL(8,2),
  pressure_bar DECIMAL(8,2),
  power_hp DECIMAL(8,2),
  power_kw DECIMAL(8,2),
  revolution_time_hours DECIMAL(8,2),
  application_rate_mm DECIMAL(8,2),
  
  -- Pricing
  gross_margin DECIMAL(5,2) DEFAULT 37.00,
  bank_subsidy DECIMAL(5,2) DEFAULT 1.00,
  additional_discount DECIMAL(5,2) DEFAULT 0.00,
  subtotal_equipment_usd DECIMAL(14,2) DEFAULT 0,
  subtotal_sprinkler_usd DECIMAL(14,2) DEFAULT 0,
  total_list_usd DECIMAL(14,2) DEFAULT 0,
  total_net_usd DECIMAL(14,2) DEFAULT 0,
  freight_usd DECIMAL(14,2) DEFAULT 0,
  installation_usd DECIMAL(14,2) DEFAULT 0,
  grand_total_usd DECIMAL(14,2) DEFAULT 0,
  
  -- Status
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved', 'rejected', 'expired')),
  valid_until DATE,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quotes_select" ON public.quotes FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "quotes_insert" ON public.quotes FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "quotes_update" ON public.quotes FOR UPDATE USING (auth.uid() IS NOT NULL);
CREATE POLICY "quotes_delete" ON public.quotes FOR DELETE USING (user_id = auth.uid());

-- =====================================================
-- 7. QUOTE ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.quote_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  part_number TEXT NOT NULL,
  description TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  list_price_usd DECIMAL(12,2) NOT NULL,
  discount_percent DECIMAL(5,2) DEFAULT 25.00,
  net_price_usd DECIMAL(12,2) NOT NULL,
  extended_list_usd DECIMAL(14,2) NOT NULL,
  extended_net_usd DECIMAL(14,2) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quote_items_select" ON public.quote_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_items_insert" ON public.quote_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_items_update" ON public.quote_items FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_items_delete" ON public.quote_items FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);

-- =====================================================
-- 8. QUOTE SPANS TABLE (Configuration of spans per quote)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.quote_spans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_id UUID REFERENCES public.quotes(id) ON DELETE CASCADE,
  span_number INTEGER NOT NULL,
  span_type TEXT NOT NULL,
  diameter TEXT NOT NULL,
  length_m DECIMAL(8,2) NOT NULL,
  outlets INTEGER,
  sprinkler_count INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.quote_spans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quote_spans_select" ON public.quote_spans FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_spans_insert" ON public.quote_spans FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_spans_update" ON public.quote_spans FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);
CREATE POLICY "quote_spans_delete" ON public.quote_spans FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.quotes WHERE id = quote_id AND auth.uid() IS NOT NULL)
);

-- =====================================================
-- 9. SETTINGS TABLE (Company info, IVA rates, etc.)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "settings_select" ON public.settings FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "settings_admin_update" ON public.settings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- =====================================================
-- 10. INVITATIONS TABLE (For user invites)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user')),
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "invitations_admin_select" ON public.invitations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);
CREATE POLICY "invitations_admin_insert" ON public.invitations FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
);

-- =====================================================
-- TRIGGERS FOR updated_at
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON public.clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NULL),
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'user')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_part_number ON public.products(part_number);
CREATE INDEX IF NOT EXISTS idx_quotes_user ON public.quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_client ON public.quotes(client_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes(status);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote ON public.quote_items(quote_id);
CREATE INDEX IF NOT EXISTS idx_clients_user ON public.clients(user_id);
