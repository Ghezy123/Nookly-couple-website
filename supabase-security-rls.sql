-- =========================================================================
-- COUPLE HUB (NOOKLY) - HARDENED RLS & SECURE RPC MIGRATION
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- Aman dijalankan berulang kali dan TIDAK menghapus data yang sudah ada.
-- =========================================================================

-- 1. Hapus semua policy permisif (USING true) agar anon key tidak bisa membaca/menulis tabel langsung
DROP POLICY IF EXISTS "Allow all on couples" ON public.couples;
DROP POLICY IF EXISTS "Allow all on users" ON public.users;
DROP POLICY IF EXISTS "Allow all on stories" ON public.stories;
DROP POLICY IF EXISTS "Allow all on replies" ON public.replies;
DROP POLICY IF EXISTS "Allow all on reactions" ON public.reactions;
DROP POLICY IF EXISTS "Allow all on memories" ON public.memories;
DROP POLICY IF EXISTS "Allow all on scrapbooks" ON public.scrapbooks;

-- Pastikan RLS aktif pada seluruh tabel (tanpa policy anon -> akses langsung ditolak 100%)
ALTER TABLE public.couples ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scrapbooks ENABLE ROW LEVEL SECURITY;

-- 2. Helper validasi token internal
CREATE OR REPLACE FUNCTION public._nookly_auth_user(p_token TEXT)
RETURNS public.users
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user public.users;
BEGIN
  IF p_token IS NULL OR length(trim(p_token)) = 0 THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Silakan masuk dulu';
  END IF;
  SELECT * INTO v_user FROM public.users WHERE token = p_token LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNAUTHORIZED: Sesi tidak valid';
  END IF;
  RETURN v_user;
END;
$$;

-- 3. Auth: Create Couple + User Pertama
CREATE OR REPLACE FUNCTION public.app_auth_create(
  p_name TEXT,
  p_password_hash TEXT,
  p_invite_code TEXT,
  p_token TEXT,
  p_now BIGINT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_couple public.couples;
  v_user public.users;
BEGIN
  INSERT INTO public.couples (invite_code, created_at)
  VALUES (upper(trim(p_invite_code)), p_now)
  RETURNING * INTO v_couple;

  INSERT INTO public.users (couple_id, name, token, password, created_at)
  VALUES (v_couple.id, trim(p_name), p_token, p_password_hash, p_now)
  RETURNING * INTO v_user;

  RETURN jsonb_build_object(
    'token', v_user.token,
    'inviteCode', v_couple.invite_code,
    'user', jsonb_build_object('id', v_user.id, 'name', v_user.name, 'mood', NULL, 'moodAt', NULL)
  );
END;
$$;

-- 4. Auth: Join Step 1 (lookup aman tanpa membocorkan token atau data pasangan lain)
CREATE OR REPLACE FUNCTION public.app_auth_login_step1(p_code TEXT, p_name TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_couple public.couples;
  v_match public.users;
  v_count INT;
BEGIN
  SELECT * INTO v_couple FROM public.couples WHERE invite_code = upper(trim(p_code)) LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Kode undangan tidak ditemukan';
  END IF;

  SELECT count(*) INTO v_count FROM public.users WHERE couple_id = v_couple.id;
  SELECT * INTO v_match
  FROM public.users
  WHERE couple_id = v_couple.id
    AND lower(trim(name)) = lower(trim(p_name))
  LIMIT 1;

  RETURN jsonb_build_object(
    'couple_id', v_couple.id,
    'invite_code', v_couple.invite_code,
    'user_count', v_count,
    'matched_user_id', v_match.id,
    'password_hash', v_match.password
  );
END;
$$;

-- 5. Auth: Join Step 2 (verifikasi hash / registrasi user ke-2)
CREATE OR REPLACE FUNCTION public.app_auth_login_step2(
  p_couple_id UUID,
  p_matched_user_id UUID,
  p_expected_hash TEXT,
  p_name TEXT,
  p_password_hash TEXT,
  p_token TEXT,
  p_now BIGINT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_couple public.couples;
  v_user public.users;
  v_count INT;
BEGIN
  SELECT * INTO v_couple FROM public.couples WHERE id = p_couple_id LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Kode undangan tidak ditemukan';
  END IF;

  IF p_matched_user_id IS NOT NULL THEN
    SELECT * INTO v_user FROM public.users WHERE id = p_matched_user_id AND couple_id = p_couple_id LIMIT 1;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Akun tidak ditemukan';
    END IF;
    IF v_user.password IS NOT NULL AND v_user.password IS DISTINCT FROM p_expected_hash THEN
      RAISE EXCEPTION 'Kata sandi salah';
    END IF;
    IF p_password_hash IS NOT NULL THEN
      UPDATE public.users SET password = p_password_hash WHERE id = v_user.id;
    END IF;
  ELSE
    SELECT count(*) INTO v_count FROM public.users WHERE couple_id = p_couple_id;
    IF v_count >= 2 THEN
      RAISE EXCEPTION 'Ruang ini sudah penuh. Masukkan nama panggilan dan kata sandi akunmu yang terdaftar.';
    END IF;
    INSERT INTO public.users (couple_id, name, token, password, created_at)
    VALUES (p_couple_id, trim(p_name), p_token, p_password_hash, p_now)
    RETURNING * INTO v_user;
  END IF;

  RETURN jsonb_build_object(
    'token', v_user.token,
    'inviteCode', v_couple.invite_code,
    'user', jsonb_build_object('id', v_user.id, 'name', v_user.name, 'mood', v_user.mood, 'moodAt', v_user.mood_at)
  );
END;
$$;

-- 6. Me & Profil
CREATE OR REPLACE FUNCTION public.app_me(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_me public.users;
  v_couple public.couples;
  v_first_id UUID;
  v_partner public.users;
  v_me_slot TEXT;
  v_partner_slot TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_couple FROM public.couples WHERE id = v_me.couple_id;
  SELECT id INTO v_first_id FROM public.users WHERE couple_id = v_me.couple_id ORDER BY created_at ASC, id ASC LIMIT 1;
  SELECT * INTO v_partner FROM public.users WHERE couple_id = v_me.couple_id AND id <> v_me.id LIMIT 1;

  v_me_slot := CASE WHEN v_first_id = v_me.id THEN 'A' ELSE 'B' END;
  v_partner_slot := CASE WHEN v_partner.id IS NULL THEN NULL WHEN v_first_id = v_partner.id THEN 'A' ELSE 'B' END;

  RETURN jsonb_build_object(
    'user', jsonb_build_object('id', v_me.id, 'name', v_me.name, 'mood', v_me.mood, 'moodAt', v_me.mood_at, 'slot', v_me_slot),
    'partner', CASE WHEN v_partner.id IS NULL THEN NULL ELSE jsonb_build_object('id', v_partner.id, 'name', v_partner.name, 'mood', v_partner.mood, 'moodAt', v_partner.mood_at, 'slot', v_partner_slot) END,
    'inviteCode', v_couple.invite_code
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.app_set_mood(p_token TEXT, p_mood TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  UPDATE public.users SET mood = p_mood, mood_at = p_now WHERE id = v_me.id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_set_name(p_token TEXT, p_name TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_clean TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  v_clean := left(trim(COALESCE(p_name, '')), 20);
  IF length(v_clean) = 0 THEN RAISE EXCEPTION 'Nama wajib diisi (maks 20 karakter)'; END IF;
  UPDATE public.users SET name = v_clean WHERE id = v_me.id;
  RETURN jsonb_build_object('ok', true, 'name', v_clean);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_set_password(p_token TEXT, p_password_hash TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  UPDATE public.users SET password = p_password_hash WHERE id = v_me.id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 7. Stories, Replies, Reactions
CREATE OR REPLACE FUNCTION public.app_stories(p_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_me public.users;
  v_res JSONB;
BEGIN
  v_me := public._nookly_auth_user(p_token);

  SELECT COALESCE(jsonb_agg(item ORDER BY (item->>'createdAt')::BIGINT DESC), '[]'::JSONB)
  INTO v_res
  FROM (
    SELECT jsonb_build_object(
      'id', s.id,
      'authorId', s.author_id,
      'authorName', COALESCE(u.name, 'Pasangan'),
      'body', s.body,
      'category', s.category,
      'mood', s.mood,
      'visibility', s.visibility,
      'createdAt', s.created_at,
      'editedAt', s.edited_at,
      'replies', CASE WHEN s.visibility = 'shared' THEN COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', r.id, 'authorId', r.author_id, 'authorName', COALESCE(ru.name, 'Pasangan'),
          'body', r.body, 'mood', r.mood, 'createdAt', r.created_at
        ) ORDER BY r.created_at ASC)
        FROM public.replies r LEFT JOIN public.users ru ON ru.id = r.author_id
        WHERE r.story_id = s.id
      ), '[]'::JSONB) ELSE '[]'::JSONB END,
      'reactions', CASE WHEN s.visibility = 'shared' THEN COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'userId', rx.user_id, 'userName', COALESCE(rxu.name, 'Pasangan'), 'mood', rx.mood
        ))
        FROM public.reactions rx LEFT JOIN public.users rxu ON rxu.id = rx.user_id
        WHERE rx.story_id = s.id
      ), '[]'::JSONB) ELSE '[]'::JSONB END
    ) AS item
    FROM public.stories s
    LEFT JOIN public.users u ON u.id = s.author_id
    WHERE s.couple_id = v_me.couple_id
      AND (s.author_id = v_me.id OR s.visibility = 'shared')
  ) sub;

  RETURN jsonb_build_object('stories', v_res);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_add_story(
  p_token TEXT, p_body TEXT, p_category TEXT, p_mood TEXT, p_visibility TEXT, p_now BIGINT
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_id BIGINT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  IF length(trim(COALESCE(p_body, ''))) = 0 THEN RAISE EXCEPTION 'Cerita tidak boleh kosong'; END IF;
  INSERT INTO public.stories (couple_id, author_id, body, category, mood, visibility, created_at)
  VALUES (v_me.couple_id, v_me.id, trim(p_body), p_category, p_mood, COALESCE(p_visibility, 'private'), p_now)
  RETURNING id INTO v_id;
  RETURN jsonb_build_object('ok', true, 'id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_edit_story(p_token TEXT, p_id BIGINT, p_patch JSONB, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_s public.stories;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_s FROM public.stories WHERE id = p_id AND couple_id = v_me.couple_id;
  IF NOT FOUND OR v_s.author_id <> v_me.id THEN RAISE EXCEPTION 'Tidak diizinkan mengubah cerita ini'; END IF;
  UPDATE public.stories SET
    body = CASE WHEN p_patch ? 'body' THEN trim(p_patch->>'body') ELSE body END,
    category = CASE WHEN p_patch ? 'category' THEN p_patch->>'category' ELSE category END,
    mood = CASE WHEN p_patch ? 'mood' THEN p_patch->>'mood' ELSE mood END,
    visibility = CASE WHEN p_patch ? 'visibility' THEN p_patch->>'visibility' ELSE visibility END,
    edited_at = p_now
  WHERE id = p_id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_del_story(p_token TEXT, p_id BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  DELETE FROM public.stories WHERE id = p_id AND couple_id = v_me.couple_id AND author_id = v_me.id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_add_reply(p_token TEXT, p_story_id BIGINT, p_body TEXT, p_mood TEXT, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_s public.stories; v_id BIGINT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_s FROM public.stories WHERE id = p_story_id AND couple_id = v_me.couple_id AND (author_id = v_me.id OR visibility = 'shared');
  IF NOT FOUND THEN RAISE EXCEPTION 'Cerita tidak ditemukan'; END IF;
  INSERT INTO public.replies (story_id, author_id, body, mood, created_at)
  VALUES (p_story_id, v_me.id, trim(p_body), p_mood, p_now)
  RETURNING id INTO v_id;
  RETURN jsonb_build_object('ok', true, 'id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_del_reply(p_token TEXT, p_reply_id BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  DELETE FROM public.replies WHERE id = p_reply_id AND author_id = v_me.id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_react(p_token TEXT, p_story_id BIGINT, p_mood TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_s public.stories;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_s FROM public.stories WHERE id = p_story_id AND couple_id = v_me.couple_id AND (author_id = v_me.id OR visibility = 'shared');
  IF NOT FOUND THEN RAISE EXCEPTION 'Cerita tidak ditemukan'; END IF;
  IF p_mood IS NULL OR length(trim(p_mood)) = 0 THEN
    DELETE FROM public.reactions WHERE story_id = p_story_id AND user_id = v_me.id;
  ELSE
    INSERT INTO public.reactions (story_id, user_id, mood)
    VALUES (p_story_id, v_me.id, p_mood)
    ON CONFLICT (story_id, user_id) DO UPDATE SET mood = EXCLUDED.mood;
  END IF;
  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 8. Memories
CREATE OR REPLACE FUNCTION public.app_memories(p_token TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_first_id UUID; v_res JSONB;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT id INTO v_first_id FROM public.users WHERE couple_id = v_me.couple_id ORDER BY created_at ASC, id ASC LIMIT 1;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', m.id::TEXT,
    'eventDate', m.event_date,
    'title', m.title,
    'description', m.description,
    'category', m.category,
    'images', m.images,
    'visibility', m.visibility,
    'createdBy', CASE WHEN m.author_id = v_first_id THEN 'A' ELSE 'B' END,
    'createdAt', m.created_at,
    'updatedAt', m.updated_at
  ) ORDER BY m.event_date DESC), '[]'::JSONB)
  INTO v_res
  FROM public.memories m
  WHERE m.couple_id = v_me.couple_id AND (m.author_id = v_me.id OR m.visibility = 'shared');

  RETURN jsonb_build_object('memories', v_res);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_add_memory(
  p_token TEXT, p_event_date TEXT, p_title TEXT, p_description TEXT,
  p_category TEXT, p_images JSONB, p_visibility TEXT, p_now BIGINT
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_first_id UUID; v_m public.memories;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT id INTO v_first_id FROM public.users WHERE couple_id = v_me.couple_id ORDER BY created_at ASC, id ASC LIMIT 1;
  INSERT INTO public.memories (couple_id, author_id, event_date, title, description, category, images, visibility, created_at, updated_at)
  VALUES (v_me.couple_id, v_me.id, p_event_date, trim(p_title), trim(COALESCE(p_description, '')), COALESCE(p_category, 'other'), COALESCE(p_images, '[]'::JSONB), COALESCE(p_visibility, 'private'), p_now, p_now)
  RETURNING * INTO v_m;

  RETURN jsonb_build_object('memory', jsonb_build_object(
    'id', v_m.id::TEXT, 'eventDate', v_m.event_date, 'title', v_m.title, 'description', v_m.description,
    'category', v_m.category, 'images', v_m.images, 'visibility', v_m.visibility,
    'createdBy', CASE WHEN v_m.author_id = v_first_id THEN 'A' ELSE 'B' END,
    'createdAt', v_m.created_at, 'updatedAt', v_m.updated_at
  ));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_edit_memory(p_token TEXT, p_id BIGINT, p_patch JSONB, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_first_id UUID; v_m public.memories; v_next_vis TEXT;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_m FROM public.memories WHERE id = p_id AND couple_id = v_me.couple_id AND (author_id = v_me.id OR visibility = 'shared');
  IF NOT FOUND THEN RAISE EXCEPTION 'Momen tidak ditemukan'; END IF;
  v_next_vis := CASE WHEN p_patch ? 'visibility' THEN p_patch->>'visibility' ELSE v_m.visibility END;
  IF v_next_vis IS DISTINCT FROM v_m.visibility AND v_m.author_id <> v_me.id THEN
    RAISE EXCEPTION 'Hanya pembuat yang bisa mengubah visibilitas';
  END IF;

  UPDATE public.memories SET
    event_date = CASE WHEN p_patch ? 'eventDate' THEN p_patch->>'eventDate' ELSE event_date END,
    title = CASE WHEN p_patch ? 'title' THEN trim(p_patch->>'title') ELSE title END,
    description = CASE WHEN p_patch ? 'description' THEN trim(COALESCE(p_patch->>'description', '')) ELSE description END,
    category = CASE WHEN p_patch ? 'category' THEN p_patch->>'category' ELSE category END,
    images = CASE WHEN p_patch ? 'images' THEN p_patch->'images' ELSE images END,
    visibility = v_next_vis,
    updated_at = p_now
  WHERE id = p_id
  RETURNING * INTO v_m;

  SELECT id INTO v_first_id FROM public.users WHERE couple_id = v_me.couple_id ORDER BY created_at ASC, id ASC LIMIT 1;
  RETURN jsonb_build_object('memory', jsonb_build_object(
    'id', v_m.id::TEXT, 'eventDate', v_m.event_date, 'title', v_m.title, 'description', v_m.description,
    'category', v_m.category, 'images', v_m.images, 'visibility', v_m.visibility,
    'createdBy', CASE WHEN v_m.author_id = v_first_id THEN 'A' ELSE 'B' END,
    'createdAt', v_m.created_at, 'updatedAt', v_m.updated_at
  ));
END;
$$;

CREATE OR REPLACE FUNCTION public.app_del_memory(p_token TEXT, p_id BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  DELETE FROM public.memories WHERE id = p_id AND couple_id = v_me.couple_id AND (author_id = v_me.id OR visibility = 'shared');
  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 9. Scrapbooks
CREATE OR REPLACE FUNCTION public.app_get_scrapbook(p_token TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users; v_row public.scrapbooks;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  SELECT * INTO v_row FROM public.scrapbooks WHERE couple_id = v_me.couple_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('state', NULL); END IF;
  RETURN jsonb_build_object('state', v_row.state, 'updatedAt', v_row.updated_at, 'updatedBy', v_row.updated_by);
END;
$$;

CREATE OR REPLACE FUNCTION public.app_save_scrapbook(p_token TEXT, p_state JSONB, p_now BIGINT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  INSERT INTO public.scrapbooks (couple_id, state, updated_at, updated_by)
  VALUES (v_me.couple_id, p_state, p_now, v_me.name)
  ON CONFLICT (couple_id) DO UPDATE SET
    state = EXCLUDED.state,
    updated_at = EXCLUDED.updated_at,
    updated_by = EXCLUDED.updated_by;
  RETURN jsonb_build_object('ok', true);
END;
$$;
