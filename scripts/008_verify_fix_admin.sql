-- Directly set is_admin = true for the demo admin user, bypassing any RLS issues
UPDATE public.profiles 
SET is_admin = true 
WHERE email = 'admin@brokerflow.demo';

-- Verify
SELECT id, email, full_name, is_admin, banned 
FROM public.profiles 
WHERE email = 'admin@brokerflow.demo';
