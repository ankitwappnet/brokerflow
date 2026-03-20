-- This script seeds sample data for testing (optional)
-- Note: This assumes a user with a specific ID exists. Update as needed.

-- Insert sample brokerage
INSERT INTO public.brokerages (id, name, address, phone, email, license_number)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Premier Realty Group', '123 Main St, New York, NY 10001', '(555) 123-4567', 'info@premierrealty.com', 'BRK-2024-001')
ON CONFLICT (id) DO NOTHING;
