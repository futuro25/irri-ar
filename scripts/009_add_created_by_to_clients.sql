-- Add created_by column to clients table to track which dealer created the client
ALTER TABLE clients ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES profiles(id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_clients_created_by ON clients(created_by);

-- Update admin user role if needed
UPDATE profiles SET role = 'admin' WHERE username = 'admin';
