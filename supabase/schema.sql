-- Your Private Chef — Supabase PostgreSQL Schema & Row Level Security
-- Run this script once in your Supabase Dashboard -> SQL Editor.

CREATE TABLE IF NOT EXISTS public.user_profiles (
  uid TEXT PRIMARY KEY,
  display_name TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.saved_recipes (
  id TEXT NOT NULL,
  owner_id TEXT NOT NULL REFERENCES public.user_profiles(uid) ON DELETE CASCADE,
  original_id TEXT NOT NULL DEFAULT '',
  title_my TEXT NOT NULL,
  title_en TEXT NOT NULL,
  country TEXT,
  country_name TEXT,
  country_name_en TEXT,
  country_flag TEXT,
  category TEXT NOT NULL DEFAULT '',
  category_en TEXT,
  estimated_calories TEXT NOT NULL DEFAULT '',
  is_low_calorie BOOLEAN NOT NULL DEFAULT FALSE,
  prep_time_minutes INTEGER NOT NULL DEFAULT 0,
  cook_time_minutes INTEGER NOT NULL DEFAULT 0,
  servings INTEGER NOT NULL DEFAULT 1,
  recipe_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (owner_id, id)
);

CREATE INDEX IF NOT EXISTS idx_saved_recipes_owner_created
  ON public.saved_recipes (owner_id, created_at DESC);

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_recipes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON public.user_profiles;
CREATE POLICY "Users can read own profile"
  ON public.user_profiles
  FOR SELECT
  USING (auth.uid()::text = uid);

DROP POLICY IF EXISTS "Users can upsert own profile" ON public.user_profiles;
CREATE POLICY "Users can upsert own profile"
  ON public.user_profiles
  FOR ALL
  USING (auth.uid()::text = uid)
  WITH CHECK (auth.uid()::text = uid);

DROP POLICY IF EXISTS "Users can manage own saved recipes" ON public.saved_recipes;
CREATE POLICY "Users can manage own saved recipes"
  ON public.saved_recipes
  FOR ALL
  USING (auth.uid()::text = owner_id)
  WITH CHECK (auth.uid()::text = owner_id);
