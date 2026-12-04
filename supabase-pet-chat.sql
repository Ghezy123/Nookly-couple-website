-- =========================================================================
-- COUPLE HUB (NOOKLY) - CHAT & STREAK PET MIGRATION (HARDENED RLS + RPC)
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =========================================================================

-- 1. Tabel Chat Berdua (messages)
CREATE TABLE IF NOT EXISTS public.messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  couple_id UUID NOT NULL REFERENCES public.couples(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  msg_type TEXT NOT NULL DEFAULT 'text',
  created_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_couple ON public.messages(couple_id, created_at DESC);

-- 2. Tabel Streak Pet, Quest & Outfits (couple_pets)
CREATE TABLE IF NOT EXISTS public.couple_pets (
  couple_id UUID PRIMARY KEY REFERENCES public.couples(id) ON DELETE CASCADE,
  pet_name TEXT NOT NULL DEFAULT 'Nooki',
  streak_days INT NOT NULL DEFAULT 0,
  growth_points INT NOT NULL DEFAULT 0,
  level INT NOT NULL DEFAULT 1,
  coins INT NOT NULL DEFAULT 50,
  last_streak_date TEXT,
  active_a_date TEXT,
  active_b_date TEXT,
  recover_month TEXT,
  recover_used INT NOT NULL DEFAULT 0,
  owned_items JSONB NOT NULL DEFAULT '[]'::JSONB,
  equipped JSONB NOT NULL DEFAULT '{}'::JSONB,
  daily_claims JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at BIGINT NOT NULL DEFAULT 0
);

-- Kunci RLS (tidak ada policy anon -> akses langsung via anon key ditolak 100%)
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couple_pets ENABLE ROW LEVEL SECURITY;

-- Helper: slot A/B untuk user
CREATE OR REPLACE FUNCTION public._nookly_user_slot(p_couple_id UUID, p_user_id UUID)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_first UUID;
BEGIN
  SELECT id INTO v_first FROM public.users WHERE couple_id = p_couple_id ORDER BY created_at ASC, id ASC LIMIT 1;
  RETURN CASE WHEN v_first = p_user_id THEN 'A' ELSE 'B' END;
END;
$$;

-- Helper: shape pet JSON
CREATE OR REPLACE FUNCTION public._nookly_shape_pet(p_couple_id UUID, p_slot TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_pet public.couple_pets;
  v_today TEXT;
  v_yest TEXT;
  v_month TEXT;
  v_broken INT := 0;
  v_rec_used INT := 0;
BEGIN
  INSERT INTO public.couple_pets (couple_id, updated_at) VALUES (p_couple_id, p_now) ON CONFLICT (couple_id) DO NOTHING;
  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = p_couple_id;

  v_today := to_char(to_timestamp((p_now / 1000.0) + 25200), 'YYYY-MM-DD');
  v_yest := to_char(to_timestamp(((p_now - 86400000) / 1000.0) + 25200), 'YYYY-MM-DD');
  v_month := left(v_today, 7);

  IF v_pet.last_streak_date IS NOT NULL AND v_pet.last_streak_date <> v_today AND v_pet.last_streak_date <> v_yest AND v_pet.streak_days > 0 THEN
    v_broken := v_pet.streak_days;
  END IF;
  v_rec_used := CASE WHEN v_pet.recover_month = v_month THEN v_pet.recover_used ELSE 0 END;

  RETURN jsonb_build_object(
    'petName', v_pet.pet_name,
    'streakDays', CASE WHEN v_broken > 0 THEN 0 ELSE v_pet.streak_days END,
    'brokenStreak', v_broken,
    'growthPoints', v_pet.growth_points,
    'level', v_pet.level,
    'coins', v_pet.coins,
    'todayActiveA', v_pet.active_a_date = v_today,
    'todayActiveB', v_pet.active_b_date = v_today,
    'mySlot', p_slot,
    'recoverLimit', 3,
    'recoverUsed', v_rec_used,
    'recoverRemaining', GREATEST(0, 3 - v_rec_used),
    'ownedItems', v_pet.owned_items,
    'equipped', v_pet.equipped,
    'todayClaims', COALESCE(v_pet.daily_claims -> v_today, '{}'::JSONB)
  );
END;
$$;

-- 3. RPC Chat
CREATE OR REPLACE FUNCTION public.app_chat_list(p_token TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_res JSONB;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT COALESCE(jsonb_agg(item ORDER BY (item->>'createdAt')::BIGINT ASC, (item->>'id')::BIGINT ASC), '[]'::JSONB)
  INTO v_res
  FROM (
    SELECT jsonb_build_object(
      'id', m.id, 'senderId', m.sender_id, 'senderName', COALESCE(u.name, 'Pasangan'),
      'body', m.body, 'msgType', m.msg_type, 'createdAt', m.created_at
    ) AS item
    FROM public.messages m
    LEFT JOIN public.users u ON u.id = m.sender_id
    WHERE m.couple_id = v_me.couple_id
    ORDER BY m.created_at DESC, m.id DESC
    LIMIT 80
  ) sub;
  RETURN jsonb_build_object('messages', v_res);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_chat_send(p_token TEXT, p_body TEXT, p_msg_type TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me public.users;
  v_slot TEXT;
  v_id BIGINT;
  v_pet public.couple_pets;
  v_today TEXT;
  v_yest TEXT;
  v_a TEXT;
  v_b TEXT;
  v_streak INT;
  v_last TEXT;
  v_type TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_type := CASE WHEN p_msg_type = 'image' THEN 'image' ELSE 'text' END;
  IF length(trim(COALESCE(p_body, ''))) = 0 THEN RAISE EXCEPTION 'Pesan tidak boleh kosong'; END IF;

  INSERT INTO public.messages (couple_id, sender_id, body, msg_type, created_at)
  VALUES (v_me.couple_id, v_me.id, trim(p_body), v_type, p_now)
  RETURNING id INTO v_id;

  -- Update keaktifan chat hari ini & streak berdua
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  v_today := to_char(to_timestamp((p_now / 1000.0) + 25200), 'YYYY-MM-DD');
  v_yest := to_char(to_timestamp(((p_now - 86400000) / 1000.0) + 25200), 'YYYY-MM-DD');

  INSERT INTO public.couple_pets (couple_id, updated_at) VALUES (v_me.couple_id, p_now) ON CONFLICT (couple_id) DO NOTHING;
  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = v_me.couple_id;

  v_a := CASE WHEN v_slot = 'A' THEN v_today ELSE v_pet.active_a_date END;
  v_b := CASE WHEN v_slot = 'B' THEN v_today ELSE v_pet.active_b_date END;
  v_streak := CASE WHEN v_pet.last_streak_date IS NOT NULL AND v_pet.last_streak_date <> v_today AND v_pet.last_streak_date <> v_yest THEN 0 ELSE v_pet.streak_days END;
  v_last := v_pet.last_streak_date;

  IF v_a = v_today AND v_b = v_today AND (v_last IS NULL OR v_last <> v_today) THEN
    v_streak := v_streak + 1;
    v_last := v_today;
  END IF;

  UPDATE public.couple_pets
  SET active_a_date = v_a, active_b_date = v_b, streak_days = v_streak, last_streak_date = v_last, updated_at = p_now
  WHERE couple_id = v_me.couple_id;

  RETURN jsonb_build_object('message', jsonb_build_object(
    'id', v_id, 'senderId', v_me.id, 'senderName', v_me.name, 'body', trim(p_body), 'msgType', v_type, 'createdAt', p_now
  ));
END;
$$;

-- 4. RPC Pet, Quest, Outfits & Recover Streak (maks 3x/bulan)
CREATE OR REPLACE FUNCTION public.app_pet_get(p_token TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_slot TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_pet_claim_quest(p_token TEXT, p_quest_id TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me public.users; v_slot TEXT; v_pet public.couple_pets;
  v_today TEXT; v_key TEXT; v_claims JSONB;
  v_coins INT := 0; v_growth_add INT := 0;
  v_growth INT; v_level INT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  v_today := to_char(to_timestamp((p_now / 1000.0) + 25200), 'YYYY-MM-DD');

  IF p_quest_id = 'chat' THEN v_coins := 25; v_growth_add := 20;
  ELSIF p_quest_id = 'photo' THEN v_coins := 30; v_growth_add := 25;
  ELSIF p_quest_id = 'mood' THEN v_coins := 20; v_growth_add := 15;
  ELSIF p_quest_id = 'play' THEN v_coins := 25; v_growth_add := 20;
  ELSIF p_quest_id = 'duo' THEN v_coins := 20; v_growth_add := 15;
  ELSE RAISE EXCEPTION 'Quest tidak valid';
  END IF;

  INSERT INTO public.couple_pets (couple_id, updated_at) VALUES (v_me.couple_id, p_now) ON CONFLICT (couple_id) DO NOTHING;
  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = v_me.couple_id;

  IF p_quest_id IN ('chat', 'duo') AND (v_pet.active_a_date IS DISTINCT FROM v_today OR v_pet.active_b_date IS DISTINCT FROM v_today) THEN
    RAISE EXCEPTION 'Kalian berdua harus sama-sama chat hari ini terlebih dahulu';
  END IF;

  v_key := p_quest_id; -- Quest bersama 2 arah (shared per couple)
  v_claims := COALESCE(v_pet.daily_claims -> v_today, '{}'::JSONB);
  IF COALESCE((v_claims ->> v_key)::BOOLEAN, false) THEN
    RAISE EXCEPTION 'Quest bersama sudah diklaim hari ini';
  END IF;

  v_claims := jsonb_set(v_claims, ARRAY[v_key], 'true'::JSONB);
  v_growth := v_pet.growth_points + v_growth_add;
  v_level := v_pet.level;
  WHILE v_growth >= 100 LOOP
    v_growth := v_growth - 100;
    v_level := v_level + 1;
  END LOOP;

  UPDATE public.couple_pets
  SET coins = v_pet.coins + v_coins, growth_points = v_growth, level = v_level,
      daily_claims = jsonb_build_object(v_today, v_claims), updated_at = p_now
  WHERE couple_id = v_me.couple_id;

  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_pet_buy_item(p_token TEXT, p_item_id TEXT, p_price INT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_slot TEXT; v_pet public.couple_pets;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  IF p_price < 0 THEN RAISE EXCEPTION 'Harga tidak valid'; END IF;

  INSERT INTO public.couple_pets (couple_id, updated_at) VALUES (v_me.couple_id, p_now) ON CONFLICT (couple_id) DO NOTHING;
  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = v_me.couple_id;

  IF v_pet.owned_items ? p_item_id THEN RAISE EXCEPTION 'Outfit sudah dimiliki'; END IF;
  IF v_pet.coins < p_price THEN RAISE EXCEPTION 'Koin belum cukup'; END IF;

  UPDATE public.couple_pets
  SET coins = v_pet.coins - p_price,
      owned_items = v_pet.owned_items || jsonb_build_array(p_item_id),
      updated_at = p_now
  WHERE couple_id = v_me.couple_id;

  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_pet_equip(p_token TEXT, p_slot TEXT, p_item_id TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_slot TEXT; v_pet public.couple_pets; v_eq JSONB;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  IF p_slot NOT IN ('hat', 'face', 'body', 'hand', 'aura') THEN RAISE EXCEPTION 'Slot tidak valid'; END IF;

  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = v_me.couple_id;
  IF p_item_id IS NOT NULL AND NOT (v_pet.owned_items ? p_item_id) THEN
    RAISE EXCEPTION 'Outfit belum dibeli';
  END IF;

  v_eq := CASE WHEN p_item_id IS NULL THEN v_pet.equipped - p_slot ELSE jsonb_set(v_pet.equipped, ARRAY[p_slot], to_jsonb(p_item_id)) END;
  UPDATE public.couple_pets SET equipped = v_eq, updated_at = p_now WHERE couple_id = v_me.couple_id;

  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_pet_rename(p_token TEXT, p_pet_name TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_slot TEXT; v_clean TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  v_clean := left(trim(COALESCE(p_pet_name, '')), 18);
  IF length(v_clean) = 0 THEN RAISE EXCEPTION 'Nama pet wajib diisi'; END IF;
  UPDATE public.couple_pets SET pet_name = v_clean, updated_at = p_now WHERE couple_id = v_me.couple_id;
  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_pet_recover_streak(p_token TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_me public.users; v_slot TEXT; v_pet public.couple_pets;
  v_today TEXT; v_yest TEXT; v_month TEXT; v_used INT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_slot := public._nookly_user_slot(v_me.couple_id, v_me.id);
  v_today := to_char(to_timestamp((p_now / 1000.0) + 25200), 'YYYY-MM-DD');
  v_yest := to_char(to_timestamp(((p_now - 86400000) / 1000.0) + 25200), 'YYYY-MM-DD');
  v_month := left(v_today, 7);

  SELECT * INTO v_pet FROM public.couple_pets WHERE couple_id = v_me.couple_id;
  IF v_pet.last_streak_date IS NULL OR v_pet.last_streak_date = v_today OR v_pet.last_streak_date = v_yest OR v_pet.streak_days <= 0 THEN
    RAISE EXCEPTION 'Streak masih aktif, tidak perlu dipulihkan';
  END IF;

  v_used := CASE WHEN v_pet.recover_month = v_month THEN v_pet.recover_used ELSE 0 END;
  IF v_used >= 3 THEN
    RAISE EXCEPTION 'Kuota pemulihan bulan ini sudah habis (maks 3x/bulan)';
  END IF;

  UPDATE public.couple_pets
  SET last_streak_date = v_yest, recover_month = v_month, recover_used = v_used + 1, updated_at = p_now
  WHERE couple_id = v_me.couple_id;

  RETURN jsonb_build_object('pet', public._nookly_shape_pet(v_me.couple_id, v_slot, p_now));
END;
$$;
