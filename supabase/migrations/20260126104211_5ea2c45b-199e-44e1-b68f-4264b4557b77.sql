-- Create table to store carbon footprint calculations
CREATE TABLE public.calculations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  car_miles INTEGER NOT NULL DEFAULT 0,
  car_type TEXT NOT NULL DEFAULT 'gasoline',
  public_transit INTEGER NOT NULL DEFAULT 0,
  flights INTEGER NOT NULL DEFAULT 0,
  electricity INTEGER NOT NULL DEFAULT 0,
  gas INTEGER NOT NULL DEFAULT 0,
  renewable BOOLEAN NOT NULL DEFAULT false,
  diet TEXT NOT NULL DEFAULT 'mixed',
  shopping INTEGER NOT NULL DEFAULT 0,
  recycling BOOLEAN NOT NULL DEFAULT false,
  total_emissions DECIMAL(10, 2) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.calculations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert calculations (no auth required for now)
CREATE POLICY "Anyone can insert calculations"
ON public.calculations
FOR INSERT
WITH CHECK (true);

-- Allow anyone to read calculations
CREATE POLICY "Anyone can read calculations"
ON public.calculations
FOR SELECT
USING (true);