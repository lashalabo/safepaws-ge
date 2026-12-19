-- ყურშა (Kursha) — Supabase Free Tier PostgreSQL Schema
-- Hardened RLS, Foster ~1 km privacy view, Haversine helper, Realtime publication,
-- Storage bucket policies, watch zone RPCs, sponsorship pledge RPC, and 15-min rate limit.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. PROFILES (Verified rescuers, vets, and foster coordinators)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'foster', 'vet', 'trainer', 'admin')),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are publicly readable" ON public.profiles;
CREATE POLICY "Profiles are publicly readable"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id AND is_verified = FALSE AND role <> 'admin');

DROP POLICY IF EXISTS "Users can update own display_name only" ON public.profiles;
CREATE POLICY "Users can update own display_name only"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id
    AND is_verified = (SELECT p.is_verified FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

-- 2. DOGS (Community Digital Passports)
CREATE TABLE IF NOT EXISTS public.dogs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  name_ka TEXT NOT NULL,
  name_en TEXT NOT NULL,
  ear_tag_id TEXT NOT NULL,
  microchip_id TEXT,
  distinctive_marks TEXT NOT NULL DEFAULT '',
  vet_clinic_name TEXT,
  sterilization_date DATE,
  district TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Tbilisi',
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  photos JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_video_url TEXT,
  vaccinated BOOLEAN NOT NULL DEFAULT FALSE,
  sterilized BOOLEAN NOT NULL DEFAULT FALSE,
  needs_medical_care BOOLEAN NOT NULL DEFAULT FALSE,
  urgent_rescue BOOLEAN NOT NULL DEFAULT FALSE,
  behavioral_tier TEXT NOT NULL CHECK (
    behavioral_tier IN ('gentle_apartment', 'shy_enclosed_yard', 'needs_trainer')
  ),
  status TEXT NOT NULL DEFAULT 'on_street' CHECK (
    status IN ('on_street', 'in_temporary_foster', 'adopted', 'taken_to_shelter_missing')
  ),
  notes_ka TEXT NOT NULL DEFAULT '',
  notes_en TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_dogs_ear_tag ON public.dogs (ear_tag_id);
CREATE INDEX IF NOT EXISTS idx_dogs_status ON public.dogs (status);
CREATE INDEX IF NOT EXISTS idx_dogs_updated ON public.dogs (updated_at DESC);

ALTER TABLE public.dogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view dog passports" ON public.dogs;
DROP POLICY IF EXISTS "Owners, verified rescuers, and admins can read exact dogs" ON public.dogs;
CREATE POLICY "Owners, verified rescuers, and admins can read exact dogs"
  ON public.dogs FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND (p.is_verified = TRUE OR p.role = 'admin')
    )
  );

-- Public Privacy View for Dogs: omits owner_id and deterministically jitters street-dog GPS (~0.35–0.65 km)
-- so anonymous scrapers / capture crews cannot extract exact street corners from the public API.
CREATE OR REPLACE VIEW public.public_dogs_view
WITH (security_invoker = FALSE) AS
SELECT
  d.id,
  d.name_ka,
  d.name_en,
  d.ear_tag_id,
  d.microchip_id,
  d.distinctive_marks,
  d.vet_clinic_name,
  d.sterilization_date,
  d.district,
  d.city,
  ROUND((d.lat + ((hashtext(d.id::text) % 9) - 4) * 0.0011)::numeric, 4)::double precision AS lat,
  ROUND((d.lng + ((hashtext(d.ear_tag_id || d.district) % 9) - 4) * 0.0014)::numeric, 4)::double precision AS lng,
  d.photos,
  d.external_video_url,
  d.vaccinated,
  d.sterilized,
  d.needs_medical_care,
  d.urgent_rescue,
  d.behavioral_tier,
  d.status,
  d.notes_ka,
  d.notes_en,
  TRUE AS is_approx_location,
  d.updated_at
FROM public.dogs d;

GRANT SELECT ON public.public_dogs_view TO anon, authenticated;

-- Privacy-safe dog registration RPC (lets anonymous citizens register a dog and get its UUID
-- back without opening public SELECT on exact coordinates in public.dogs)
CREATE OR REPLACE FUNCTION public.register_dog_passport(
  p_name_ka TEXT,
  p_name_en TEXT,
  p_ear_tag_id TEXT,
  p_microchip_id TEXT,
  p_distinctive_marks TEXT,
  p_vet_clinic_name TEXT,
  p_sterilization_date DATE,
  p_district TEXT,
  p_city TEXT,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_photos JSONB,
  p_external_video_url TEXT,
  p_vaccinated BOOLEAN,
  p_sterilized BOOLEAN,
  p_needs_medical_care BOOLEAN,
  p_urgent_rescue BOOLEAN,
  p_behavioral_tier TEXT,
  p_status TEXT,
  p_notes_ka TEXT,
  p_notes_en TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.dogs (
    owner_id, name_ka, name_en, ear_tag_id, microchip_id,
    distinctive_marks, vet_clinic_name, sterilization_date,
    district, city, lat, lng, photos, external_video_url,
    vaccinated, sterilized, needs_medical_care, urgent_rescue,
    behavioral_tier, status, notes_ka, notes_en
  )
  VALUES (
    auth.uid(),
    LEFT(COALESCE(p_name_ka, ''), 100),
    LEFT(COALESCE(p_name_en, ''), 100),
    LEFT(COALESCE(p_ear_tag_id, ''), 60),
    NULLIF(LEFT(trim(COALESCE(p_microchip_id, '')), 60), ''),
    LEFT(COALESCE(p_distinctive_marks, ''), 500),
    NULLIF(LEFT(trim(COALESCE(p_vet_clinic_name, '')), 160), ''),
    p_sterilization_date,
    LEFT(COALESCE(p_district, ''), 100),
    LEFT(COALESCE(NULLIF(trim(p_city), ''), 'Tbilisi'), 80),
    p_lat,
    p_lng,
    COALESCE(p_photos, '[]'::jsonb),
    NULLIF(LEFT(trim(COALESCE(p_external_video_url, '')), 500), ''),
    COALESCE(p_vaccinated, FALSE),
    COALESCE(p_sterilized, FALSE),
    COALESCE(p_needs_medical_care, FALSE),
    COALESCE(p_urgent_rescue, FALSE),
    p_behavioral_tier,
    COALESCE(p_status, 'on_street'),
    LEFT(COALESCE(p_notes_ka, ''), 1000),
    LEFT(COALESCE(p_notes_en, ''), 1000)
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_dog_passport TO anon, authenticated;

DROP POLICY IF EXISTS "Authenticated or anonymous citizens can register dogs" ON public.dogs;
CREATE POLICY "Authenticated or anonymous citizens can register dogs"
  ON public.dogs FOR INSERT
  TO anon, authenticated
  WITH CHECK (owner_id IS NULL OR (SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS "Owners or verified admins can update dog passports" ON public.dogs;
CREATE POLICY "Owners or verified admins can update dog passports"
  ON public.dogs FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND (p.is_verified = TRUE OR p.role = 'admin')
    )
  )
  WITH CHECK (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND (p.is_verified = TRUE OR p.role = 'admin')
    )
  );

DROP POLICY IF EXISTS "Owners or admins can delete dog passports" ON public.dogs;
CREATE POLICY "Owners or admins can delete dog passports"
  ON public.dogs FOR DELETE
  TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

-- 3. ALERTS (Anonymous Capture Van Sightings — auto-expire after 2 hours)
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  witnesses_needed BOOLEAN NOT NULL DEFAULT TRUE,
  note TEXT NOT NULL DEFAULT '',
  linked_dog_id UUID REFERENCES public.dogs(id) ON DELETE SET NULL,
  source_post_url TEXT,
  resolution_status TEXT NOT NULL DEFAULT 'active' CHECK (resolution_status IN ('active', 'dog_safe_indoors', 'van_left')),
  resolved_at TIMESTAMPTZ,
  reporter_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '2 hours')
);

CREATE INDEX IF NOT EXISTS idx_alerts_expires ON public.alerts (expires_at);
CREATE INDEX IF NOT EXISTS idx_alerts_reporter_created ON public.alerts (reporter_hash, created_at DESC);

ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read active alerts" ON public.alerts;
CREATE POLICY "Anyone can read active alerts"
  ON public.alerts FOR SELECT
  TO anon, authenticated
  USING (expires_at > NOW());

DROP POLICY IF EXISTS "Verified admins can delete alerts" ON public.alerts;
CREATE POLICY "Verified admins can delete alerts"
  ON public.alerts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

-- 4. ALERT RESPONDERS ("I'm On My Way" anonymous counter)
CREATE TABLE IF NOT EXISTS public.alert_responders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID NOT NULL REFERENCES public.alerts(id) ON DELETE CASCADE,
  responder_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (alert_id, responder_hash)
);

ALTER TABLE public.alert_responders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read alert responder counts" ON public.alert_responders;
CREATE POLICY "Anyone can read alert responder counts"
  ON public.alert_responders FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Anyone can insert responder via unique hash" ON public.alert_responders;
CREATE POLICY "Anyone can insert responder via unique hash"
  ON public.alert_responders FOR INSERT
  TO anon, authenticated
  WITH CHECK (length(responder_hash) >= 8);

-- 5. WATCH ZONES (Neighborhood Web Push subscriptions — private via RPCs)
CREATE TABLE IF NOT EXISTS public.watch_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL,
  label TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  radius_km NUMERIC(3,1) NOT NULL CHECK (radius_km >= 1 AND radius_km <= 5),
  push_subscription JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_watch_zones_session ON public.watch_zones (session_hash);

ALTER TABLE public.watch_zones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can insert watch zones" ON public.watch_zones;
DROP POLICY IF EXISTS "Users can view own watch zones" ON public.watch_zones;
CREATE POLICY "Users can view own watch zones"
  ON public.watch_zones FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can delete own watch zones" ON public.watch_zones;
CREATE POLICY "Users can delete own watch zones"
  ON public.watch_zones FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

-- 6. FOSTER HOSTS & PRIVACY-PRESERVING PUBLIC VIEW (~1 km jitter)
CREATE TABLE IF NOT EXISTS public.foster_hosts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Tbilisi',
  exact_lat DOUBLE PRECISION NOT NULL,
  exact_lng DOUBLE PRECISION NOT NULL,
  approx_lat DOUBLE PRECISION NOT NULL,
  approx_lng DOUBLE PRECISION NOT NULL,
  capacity_dogs INTEGER NOT NULL DEFAULT 1 CHECK (capacity_dogs BETWEEN 1 AND 15),
  fence_security TEXT NOT NULL CHECK (
    fence_security IN ('fully_fenced', 'indoor_apartment', 'needs_fence_repair')
  ),
  needed_support_ka TEXT NOT NULL DEFAULT '',
  needed_support_en TEXT NOT NULL DEFAULT '',
  open_capacity BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.foster_hosts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners and admins can read exact foster rows" ON public.foster_hosts;
CREATE POLICY "Owners and admins can read exact foster rows"
  ON public.foster_hosts FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = owner_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Authenticated users can create foster listing" ON public.foster_hosts;
CREATE POLICY "Authenticated users can create foster listing"
  ON public.foster_hosts FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS "Owners can update their foster listing" ON public.foster_hosts;
CREATE POLICY "Owners can update their foster listing"
  ON public.foster_hosts FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS "Owners can delete their foster listing" ON public.foster_hosts;
CREATE POLICY "Owners can delete their foster listing"
  ON public.foster_hosts FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id);

-- Public Privacy View: exposes ONLY jittered ~1 km coordinates and neighborhood
CREATE OR REPLACE VIEW public.public_fosters_view
WITH (security_invoker = FALSE) AS
SELECT
  fh.id,
  fh.display_name,
  fh.neighborhood,
  fh.city,
  ROUND((fh.approx_lat + ((hashtext(fh.id::text) % 9) - 4) * 0.0012)::numeric, 4)::double precision AS approx_lat,
  ROUND((fh.approx_lng + ((hashtext(fh.neighborhood) % 9) - 4) * 0.0015)::numeric, 4)::double precision AS approx_lng,
  fh.capacity_dogs,
  fh.fence_security,
  fh.needed_support_ka,
  fh.needed_support_en,
  fh.open_capacity,
  COALESCE(p.is_verified, FALSE) AS is_verified
FROM public.foster_hosts fh
LEFT JOIN public.profiles p ON p.id = fh.owner_id
WHERE fh.open_capacity = TRUE;

GRANT SELECT ON public.public_fosters_view TO anon, authenticated;

-- 7. SPONSORSHIPS (0% platform fees, direct TBC/BOG IBANs)
CREATE TABLE IF NOT EXISTS public.sponsorships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  foster_host_id UUID NOT NULL REFERENCES public.foster_hosts(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  foster_label TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  title_ka TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ka TEXT NOT NULL,
  description_en TEXT NOT NULL,
  monthly_target_gel INTEGER NOT NULL CHECK (monthly_target_gel > 0),
  pledged_gel INTEGER NOT NULL DEFAULT 0,
  tbc_iban TEXT NOT NULL,
  bog_iban TEXT NOT NULL,
  is_one_time BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.sponsorships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view sponsorships" ON public.sponsorships;
CREATE POLICY "Anyone can view sponsorships"
  ON public.sponsorships FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Owners can manage own sponsorships" ON public.sponsorships;
CREATE POLICY "Owners can manage own sponsorships"
  ON public.sponsorships FOR ALL
  TO authenticated
  USING ((SELECT auth.uid()) = owner_id)
  WITH CHECK ((SELECT auth.uid()) = owner_id);

-- 8. PRIVATE REALTIME HANDOFF MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.foster_hosts(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_alias TEXT NOT NULL,
  body TEXT NOT NULL CHECK (length(trim(body)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_thread_created ON public.messages (thread_id, created_at ASC);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated thread participants can read messages" ON public.messages;
CREATE POLICY "Authenticated thread participants can read messages"
  ON public.messages FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = sender_id
    OR EXISTS (
      SELECT 1 FROM public.foster_hosts fh
      WHERE fh.id = thread_id AND fh.owner_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS "Authenticated users can send messages" ON public.messages;
CREATE POLICY "Authenticated users can send messages"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = sender_id);

-- 9. VETS & TRAINERS DIRECTORY
CREATE TABLE IF NOT EXISTS public.vets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ka TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('vet_clinic', 'sterilization', 'trainer')),
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  address_ka TEXT NOT NULL,
  address_en TEXT NOT NULL,
  phone TEXT NOT NULL,
  hours_ka TEXT NOT NULL,
  hours_en TEXT NOT NULL,
  is_24h_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  low_cost_sterilization BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  services_ka TEXT NOT NULL,
  services_en TEXT NOT NULL
);

ALTER TABLE public.vets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view vets directory" ON public.vets;
CREATE POLICY "Anyone can view vets directory"
  ON public.vets FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Verified admins can manage vets" ON public.vets;
CREATE POLICY "Verified admins can manage vets"
  ON public.vets FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

-- 10. HAVERSINE DISTANCE SQL HELPER (km)
CREATE OR REPLACE FUNCTION public.haversine_km(
  lat1 DOUBLE PRECISION,
  lng1 DOUBLE PRECISION,
  lat2 DOUBLE PRECISION,
  lng2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION
LANGUAGE SQL
IMMUTABLE
SET search_path = public
AS $$
  SELECT 6371.0 * 2.0 * ASIN(
    LEAST(1.0, SQRT(
      POWER(SIN(RADIANS(lat2 - lat1) / 2.0), 2) +
      COS(RADIANS(lat1)) * COS(RADIANS(lat2)) *
      POWER(SIN(RADIANS(lng2 - lng1) / 2.0), 2)
    ))
  );
$$;

-- 11. RATE-LIMITED CAPTURE ALERT RPC (1 alert per 15 minutes per hashed device/IP)
CREATE OR REPLACE FUNCTION public.create_capture_alert(
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_witnesses_needed BOOLEAN,
  p_note TEXT,
  p_linked_dog_id UUID,
  p_reporter_hash TEXT,
  p_source_post_url TEXT DEFAULT NULL
)
RETURNS public.alerts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recent_count INTEGER;
  v_inserted public.alerts;
BEGIN
  IF length(trim(coalesce(p_reporter_hash, ''))) < 8 THEN
    RAISE EXCEPTION 'Invalid reporter hash';
  END IF;

  SELECT COUNT(*) INTO v_recent_count
  FROM public.alerts
  WHERE reporter_hash = p_reporter_hash
    AND created_at > (NOW() - INTERVAL '15 minutes');

  IF v_recent_count > 0 THEN
    RAISE EXCEPTION 'Rate limit exceeded: 1 alert every 15 minutes per device';
  END IF;

  INSERT INTO public.alerts (
    lat,
    lng,
    witnesses_needed,
    note,
    linked_dog_id,
    reporter_hash,
    source_post_url
  )
  VALUES (
    p_lat,
    p_lng,
    COALESCE(p_witnesses_needed, TRUE),
    LEFT(COALESCE(p_note, ''), 500),
    p_linked_dog_id,
    p_reporter_hash,
    NULLIF(LEFT(trim(COALESCE(p_source_post_url, '')), 500), '')
  )
  RETURNING * INTO v_inserted;

  RETURN v_inserted;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_capture_alert TO anon, authenticated;

-- 11b. ANTI-SPOOFING ALERT RESOLUTION VOTE TABLE & RPC
-- Verified coordinators/admins can resolve immediately; anonymous callers require 2 distinct device confirmations.
CREATE TABLE IF NOT EXISTS public.alert_status_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID NOT NULL REFERENCES public.alerts(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'dog_safe_indoors', 'van_left')),
  session_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (alert_id, session_hash)
);

ALTER TABLE public.alert_status_votes ENABLE ROW LEVEL SECURITY;

DROP FUNCTION IF EXISTS public.update_alert_status(UUID, TEXT, TEXT);
CREATE OR REPLACE FUNCTION public.update_alert_status(
  p_alert_id UUID,
  p_status TEXT,
  p_session_hash TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_verified BOOLEAN := FALSE;
  v_votes INTEGER := 0;
  v_required INTEGER := 2;
  v_applied BOOLEAN := FALSE;
  v_current_status TEXT;
BEGIN
  IF length(trim(coalesce(p_session_hash, ''))) < 8 THEN
    RAISE EXCEPTION 'Invalid session hash';
  END IF;

  IF p_status NOT IN ('active', 'dog_safe_indoors', 'van_left') THEN
    RAISE EXCEPTION 'Invalid alert status';
  END IF;

  SELECT resolution_status INTO v_current_status
  FROM public.alerts
  WHERE id = p_alert_id AND expires_at > NOW();

  IF v_current_status IS NULL THEN
    RAISE EXCEPTION 'Active alert not found';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND (p.is_verified = TRUE OR p.role = 'admin')
  ) INTO v_is_verified;

  IF COALESCE(v_is_verified, FALSE) THEN
    v_required := 1;
    v_votes := 1;
    v_applied := TRUE;
    UPDATE public.alerts
    SET
      resolution_status = p_status,
      resolved_at = CASE WHEN p_status = 'active' THEN NULL ELSE NOW() END
    WHERE id = p_alert_id;
    v_current_status := p_status;
  ELSE
    INSERT INTO public.alert_status_votes (alert_id, status, session_hash)
    VALUES (p_alert_id, p_status, p_session_hash)
    ON CONFLICT (alert_id, session_hash)
    DO UPDATE SET status = EXCLUDED.status, created_at = NOW();

    SELECT COUNT(*)::INTEGER INTO v_votes
    FROM public.alert_status_votes
    WHERE alert_id = p_alert_id AND status = p_status;

    IF v_votes >= v_required THEN
      v_applied := TRUE;
      UPDATE public.alerts
      SET
        resolution_status = p_status,
        resolved_at = CASE WHEN p_status = 'active' THEN NULL ELSE NOW() END
      WHERE id = p_alert_id;
      v_current_status := p_status;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'resolution_status', v_current_status,
    'votes', v_votes,
    'required_votes', v_required,
    'applied', v_applied
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_alert_status TO anon, authenticated;

-- 12. IDEMPOTENT ANONYMOUS RESPONDER COUNTER RPC
CREATE OR REPLACE FUNCTION public.respond_to_alert(
  p_alert_id UUID,
  p_responder_hash TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total INTEGER;
BEGIN
  IF length(trim(coalesce(p_responder_hash, ''))) < 8 THEN
    RAISE EXCEPTION 'Invalid responder hash';
  END IF;

  INSERT INTO public.alert_responders (alert_id, responder_hash)
  VALUES (p_alert_id, p_responder_hash)
  ON CONFLICT (alert_id, responder_hash) DO NOTHING;

  SELECT COUNT(*) INTO v_total
  FROM public.alert_responders
  WHERE alert_id = p_alert_id;

  RETURN v_total;
END;
$$;

GRANT EXECUTE ON FUNCTION public.respond_to_alert TO anon, authenticated;

-- 13. PRIVACY-SAFE WATCH ZONE CREATE & DELETE RPCs
CREATE OR REPLACE FUNCTION public.create_watch_zone(
  p_session_hash TEXT,
  p_label TEXT,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_radius_km NUMERIC,
  p_push_subscription JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
  v_id UUID;
BEGIN
  IF length(trim(coalesce(p_session_hash, ''))) < 8 THEN
    RAISE EXCEPTION 'Invalid session hash';
  END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.watch_zones
  WHERE session_hash = p_session_hash;

  IF v_count >= 2 THEN
    RAISE EXCEPTION 'Maximum 2 Watch Zones allowed per device';
  END IF;

  INSERT INTO public.watch_zones (
    user_id,
    session_hash,
    label,
    lat,
    lng,
    radius_km,
    push_subscription
  )
  VALUES (
    auth.uid(),
    p_session_hash,
    LEFT(COALESCE(NULLIF(trim(p_label), ''), 'Watch Zone'), 80),
    p_lat,
    p_lng,
    GREATEST(1.0, LEAST(5.0, p_radius_km)),
    p_push_subscription
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_watch_zone TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.delete_watch_zone_by_session(
  p_id UUID,
  p_session_hash TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted INTEGER;
BEGIN
  DELETE FROM public.watch_zones
  WHERE id = p_id
    AND (session_hash = p_session_hash OR user_id = auth.uid());

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted > 0;
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_watch_zone_by_session TO anon, authenticated;

-- 14. SPONSORSHIP PLEDGE RPC
CREATE OR REPLACE FUNCTION public.pledge_sponsorship(
  p_sponsorship_id UUID,
  p_amount_gel INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  IF p_amount_gel < 1 OR p_amount_gel > 5000 THEN
    RAISE EXCEPTION 'Invalid pledge amount';
  END IF;

  UPDATE public.sponsorships
  SET pledged_gel = pledged_gel + p_amount_gel
  WHERE id = p_sponsorship_id
  RETURNING pledged_gel INTO v_updated;

  RETURN v_updated;
END;
$$;

GRANT EXECUTE ON FUNCTION public.pledge_sponsorship TO anon, authenticated;

-- 15. MATCH WATCH ZONES USING HAVERSINE (called by Edge Function via service role)
CREATE OR REPLACE FUNCTION public.find_matching_watch_zones(
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION
)
RETURNS TABLE (
  id UUID,
  label TEXT,
  push_subscription JSONB,
  distance_km DOUBLE PRECISION
)
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    wz.id,
    wz.label,
    wz.push_subscription,
    public.haversine_km(p_lat, p_lng, wz.lat, wz.lng) AS distance_km
  FROM public.watch_zones wz
  WHERE public.haversine_km(p_lat, p_lng, wz.lat, wz.lng) <= wz.radius_km;
$$;

REVOKE ALL ON FUNCTION public.find_matching_watch_zones FROM PUBLIC, anon, authenticated;

-- 15b. VERIFIED CLINIC FREE CARE OFFERS (anti-spam gated + crowd-flagged expiry)
CREATE TABLE IF NOT EXISTS public.vet_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vet_id UUID REFERENCES public.vets(id) ON DELETE SET NULL,
  clinic_name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Tbilisi',
  contact_phone TEXT NOT NULL,
  offer_type TEXT NOT NULL CHECK (offer_type IN ('free_vaccination', 'free_exam', 'free_sterilization', 'rescue_discount')),
  eligibility TEXT NOT NULL CHECK (eligibility IN ('stray_rescues', 'ear_tagged_only', 'all_dogs')),
  exclusions_ka TEXT NOT NULL DEFAULT '',
  exclusions_en TEXT NOT NULL DEFAULT '',
  schedule_note_ka TEXT NOT NULL,
  schedule_note_en TEXT NOT NULL,
  valid_until DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ended_reports_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.vet_offers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public view active verified vet offers or own submissions" ON public.vet_offers;
CREATE POLICY "Public view active verified vet offers or own submissions"
  ON public.vet_offers FOR SELECT
  TO anon, authenticated
  USING (
    (
      is_verified = TRUE
      AND is_active = TRUE
      AND valid_until >= CURRENT_DATE
      AND ended_reports_count < 3
    )
    OR created_by = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Authenticated users submit unverified vet offers" ON public.vet_offers;
CREATE POLICY "Authenticated users submit unverified vet offers"
  ON public.vet_offers FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = created_by
    AND is_verified = FALSE
    AND ended_reports_count = 0
  );

DROP POLICY IF EXISTS "Owners pause/edit or admins manage vet offers" ON public.vet_offers;
CREATE POLICY "Owners pause/edit or admins manage vet offers"
  ON public.vet_offers FOR UPDATE
  TO authenticated
  USING (
    created_by = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  )
  WITH CHECK (
    created_by = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
    )
  );

CREATE OR REPLACE FUNCTION public.protect_vet_offer_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.role = 'admin'
  ) INTO v_is_admin;

  IF NOT COALESCE(v_is_admin, FALSE) THEN
    NEW.is_verified := OLD.is_verified;
    NEW.ended_reports_count := OLD.ended_reports_count;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_vet_offer_fields ON public.vet_offers;
CREATE TRIGGER trg_protect_vet_offer_fields
  BEFORE UPDATE ON public.vet_offers
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_vet_offer_fields();

CREATE TABLE IF NOT EXISTS public.vet_offer_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id UUID NOT NULL REFERENCES public.vet_offers(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (offer_id, session_hash)
);

ALTER TABLE public.vet_offer_reports ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.report_vet_offer_ended(
  p_offer_id UUID,
  p_session_hash TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  INSERT INTO public.vet_offer_reports (offer_id, session_hash)
  VALUES (p_offer_id, p_session_hash)
  ON CONFLICT (offer_id, session_hash) DO NOTHING;

  SELECT COUNT(*)::INTEGER INTO v_count
  FROM public.vet_offer_reports
  WHERE offer_id = p_offer_id;

  UPDATE public.vet_offers
  SET ended_reports_count = v_count
  WHERE id = p_offer_id;

  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.report_vet_offer_ended TO anon, authenticated;

-- 16. STORAGE BUCKET FOR EXIF-STRIPPED <150KB WEBP DOG PHOTOS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dog-photos',
  'dog-photos',
  TRUE,
  204800,
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read dog-photos" ON storage.objects;
CREATE POLICY "Public read dog-photos"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'dog-photos');

DROP POLICY IF EXISTS "Public upload dog-photos" ON storage.objects;
CREATE POLICY "Public upload dog-photos"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'dog-photos');

-- 17. ENABLE SUPABASE REALTIME FOR LIVE ALERTS & HANDOFF CHAT
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'alerts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;
END $$;
