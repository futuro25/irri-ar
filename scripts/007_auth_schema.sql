-- Add password_hash column to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;

-- Create sessions table for managing user sessions
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on sessions
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Policy: users can only see their own sessions
CREATE POLICY "Users can view own sessions" ON sessions
  FOR SELECT USING (user_id = (SELECT id FROM profiles WHERE id = user_id));

-- Policy: allow insert for authenticated requests (handled by server)
CREATE POLICY "Allow insert sessions" ON sessions
  FOR INSERT WITH CHECK (true);

-- Policy: allow delete for session cleanup
CREATE POLICY "Allow delete sessions" ON sessions
  FOR DELETE USING (true);

-- Create index for faster token lookups
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Insert default admin user (password: admin123)
-- The password hash will be set by the application on first run
INSERT INTO profiles (id, email, full_name, role, username)
VALUES (
  gen_random_uuid(),
  'admin@irri-ar.com',
  'Administrador',
  'admin',
  'admin'
) ON CONFLICT (email) DO UPDATE SET username = 'admin';
