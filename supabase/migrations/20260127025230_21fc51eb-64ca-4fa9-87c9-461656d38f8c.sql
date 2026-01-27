-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "Users can view all profiles for leaderboard"
ON public.profiles FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);

-- Add user_id and calculation_date to calculations table
ALTER TABLE public.calculations 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
ADD COLUMN calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
ADD COLUMN vehicle_type TEXT NOT NULL DEFAULT 'car';

-- Drop existing RLS policies on calculations
DROP POLICY IF EXISTS "Anyone can insert calculations" ON public.calculations;
DROP POLICY IF EXISTS "Anyone can read calculations" ON public.calculations;

-- Create new RLS policies for user-specific data
CREATE POLICY "Users can view their own calculations"
ON public.calculations FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own calculations"
ON public.calculations FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own calculations"
ON public.calculations FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own calculations"
ON public.calculations FOR DELETE
USING (auth.uid() = user_id);

-- Create achievements table for tracking user badges
CREATE TABLE public.achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id TEXT NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- Enable RLS on achievements
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- RLS policies for achievements
CREATE POLICY "Users can view all achievements for leaderboard"
ON public.achievements FOR SELECT
USING (true);

CREATE POLICY "Users can insert their own achievements"
ON public.achievements FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create user_stats view for leaderboard calculations
CREATE OR REPLACE VIEW public.user_stats AS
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

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for profiles timestamp
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();