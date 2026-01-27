-- Drop the existing view and recreate with security_invoker
DROP VIEW IF EXISTS public.user_stats;

CREATE OR REPLACE VIEW public.user_stats
WITH (security_invoker=on) AS
SELECT 
  p.user_id,
  p.name,
  COUNT(c.id) as total_calculations,
  COALESCE(AVG(c.total_emissions), 0) as avg_emissions,
  COALESCE(SUM(c.total_emissions), 0) as total_emissions,
  COUNT(DISTINCT c.calculation_date) as tracking_days,
  (SELECT COUNT(*) FROM public.achievements a WHERE a.user_id = p.user_id) as badge_count
FROM public.profiles p
LEFT JOIN public.calculations c ON c.user_id = p.user_id
GROUP BY p.user_id, p.name;