-- =====================================================
-- Update role constraint to include 'dealer'
-- =====================================================

-- Drop the existing check constraint
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

-- Add new check constraint with 'admin' and 'dealer' roles
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check 
  CHECK (role IN ('admin', 'dealer'));

-- Update any existing 'user' or 'manager' roles to 'dealer'
UPDATE public.profiles SET role = 'dealer' WHERE role IN ('user', 'manager');

-- Also update invitations table constraint
ALTER TABLE public.invitations DROP CONSTRAINT IF EXISTS invitations_role_check;
ALTER TABLE public.invitations ADD CONSTRAINT invitations_role_check 
  CHECK (role IN ('admin', 'dealer'));
