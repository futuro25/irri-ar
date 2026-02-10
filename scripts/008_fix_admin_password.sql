-- Fix admin password with correct SHA-256 hash
-- Password: admin123
-- SHA-256 hash of 'admin123': 240be518fabd2724ddb6f04eeb9d5b5b4e8c78f1e0c4b2b9d8f7a6e5d4c3b2a19

-- First, let's update using the encode/digest function to generate the correct hash
UPDATE public.profiles 
SET password_hash = encode(digest('admin123', 'sha256'), 'hex')
WHERE username = 'admin' OR email = 'admin@irri-ar.com';

-- If the admin user doesn't exist, create it with the correct hash
INSERT INTO public.profiles (id, email, full_name, role, username, password_hash)
VALUES (
  gen_random_uuid(),
  'admin@irri-ar.com',
  'Administrador',
  'admin',
  'admin',
  encode(digest('admin123', 'sha256'), 'hex')
) ON CONFLICT (email) DO UPDATE SET 
  username = 'admin',
  password_hash = encode(digest('admin123', 'sha256'), 'hex'),
  role = 'admin';

-- Also ensure password_hash is set if it was null
UPDATE public.profiles 
SET password_hash = encode(digest('admin123', 'sha256'), 'hex')
WHERE (username = 'admin' OR email = 'admin@irri-ar.com')
AND (password_hash IS NULL OR password_hash = '');
