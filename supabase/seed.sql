-- Seed data for Paper Types
INSERT INTO public.paper_types (name, is_active) VALUES
  ('Chromo', true),
  ('Semi Gloss', true),
  ('Direct Thermal', true),
  ('Polyester', true)
ON CONFLICT (name) DO UPDATE SET is_active = EXCLUDED.is_active;

-- Seed data for Paper Colors
INSERT INTO public.paper_colors (name, is_active) VALUES
  ('White', true),
  ('Yellow', true),
  ('Green', true),
  ('Blue', true),
  ('Red', true)
ON CONFLICT (name) DO UPDATE SET is_active = EXCLUDED.is_active;

-- Seed data for Core Sizes
INSERT INTO public.core_sizes (value, unit, is_active) VALUES
  (1, 'inch', true),
  (1.5, 'inch', true),
  (3, 'inch', true)
ON CONFLICT (value, unit) DO UPDATE SET is_active = EXCLUDED.is_active;

-- Seed data for Label Sizes
INSERT INTO public.label_sizes (width, height, unit, is_active) VALUES
  (100, 150, 'mm', true),
  (50, 25, 'mm', true),
  (40, 30, 'mm', true),
  (100, 50, 'mm', true)
ON CONFLICT (width, height, unit) DO UPDATE SET is_active = EXCLUDED.is_active;

-- Seed data for UPS Masters
INSERT INTO public.ups_masters (value, is_active) VALUES
  (1, true),
  (2, true),
  (3, true),
  (4, true)
ON CONFLICT (value) DO UPDATE SET is_active = EXCLUDED.is_active;
