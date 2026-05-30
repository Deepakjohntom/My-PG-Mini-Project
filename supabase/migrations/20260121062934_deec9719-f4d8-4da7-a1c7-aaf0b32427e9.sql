-- Create parking_locations table
CREATE TABLE public.parking_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  price_per_hour DECIMAL(10,2) NOT NULL,
  total_slots INTEGER NOT NULL,
  available_slots INTEGER NOT NULL,
  image TEXT DEFAULT 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800',
  rating DECIMAL(2,1) DEFAULT 4.5,
  distance TEXT DEFAULT '1.0 km',
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.parking_locations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read locations (public data)
CREATE POLICY "Anyone can view parking locations"
ON public.parking_locations
FOR SELECT
USING (true);

-- Only authenticated users can manage locations (admin functionality)
CREATE POLICY "Authenticated users can insert locations"
ON public.parking_locations
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update locations"
ON public.parking_locations
FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can delete locations"
ON public.parking_locations
FOR DELETE
TO authenticated
USING (true);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_parking_locations_updated_at
BEFORE UPDATE ON public.parking_locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert initial sample data
INSERT INTO public.parking_locations (name, address, price_per_hour, total_slots, available_slots, lat, lng) VALUES
('Central City Parking', '123 Main Street, Downtown', 5.00, 150, 45, 40.7128, -74.0060),
('Harbor View Garage', '456 Harbor Blvd, Waterfront', 8.00, 200, 78, 40.7089, -74.0125),
('Midtown Plaza Parking', '789 5th Avenue, Midtown', 12.00, 100, 23, 40.7549, -73.9840),
('Airport Economy Lot', '100 Airport Road, Terminal Area', 15.00, 500, 234, 40.6413, -73.7781),
('University District Parking', '200 College Ave, University Area', 3.00, 80, 56, 40.7295, -73.9965);