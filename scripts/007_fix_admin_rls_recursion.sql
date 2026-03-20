-- Fix: The "Admins can view all profiles" policy causes infinite recursion
-- because it queries the profiles table (which triggers the same policy).
-- Solution: Use a SECURITY DEFINER function that bypasses RLS.

-- 1. Create a function that checks admin status WITHOUT going through RLS
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = user_id),
    false
  );
$$;

-- 2. Drop the recursive policy
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- 3. Recreate the policy using the SECURITY DEFINER function
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = id                       -- users can always see their own profile
    OR public.is_admin(auth.uid()) = true  -- admins can see all profiles
  );
