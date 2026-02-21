
-- Create a security definer function to return global leaderboard data
-- This bypasses RLS on calculations to aggregate stats for all users
CREATE OR REPLACE FUNCTION public.get_global_leaderboard()
RETURNS TABLE (
  user_id uuid,
  name text,
  total_calculations bigint,
  avg_emissions numeric,
  total_emissions numeric,
  tracking_days bigint,
  badge_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.user_id,
    p.name,
    count(c.id) AS total_calculations,
    COALESCE(avg(c.total_emissions), 0::numeric) AS avg_emissions,
    COALESCE(sum(c.total_emissions), 0::numeric) AS total_emissions,
    count(DISTINCT c.calculation_date) AS tracking_days,
    (SELECT count(*) FROM achievements a WHERE a.user_id = p.user_id) AS badge_count
  FROM profiles p
  LEFT JOIN calculations c ON c.user_id = p.user_id
  GROUP BY p.user_id, p.name
  HAVING count(DISTINCT c.calculation_date) > 0
  ORDER BY avg_emissions ASC
  LIMIT 50;
$$;
