-- =========================================================================
-- COUPLE HUB (NOOKLY) - AUTH SECURITY, LOCKOUT & RECOVERY CODE MIGRATION
-- Jalankan skrip ini di: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- =========================================================================

-- 1. Tambah kolom keamanan akun pada tabel users (aman dijalankan berulang kali)
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS recovery_hash TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS failed_attempts INT NOT NULL DEFAULT 0;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS locked_until BIGINT NOT NULL DEFAULT 0;

-- 2. Update Auth Create: simpan password hash + recovery code hash
CREATE OR REPLACE FUNCTION public.app_auth_create(
  p_name TEXT,
  p_password_hash TEXT,
  p_invite_code TEXT,
  p_token TEXT,
  p_now BIGINT,
  p_recovery_hash TEXT DEFAULT NULL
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

  INSERT INTO public.users (couple_id, name, token, password, recovery_hash, created_at)
  VALUES (v_couple.id, trim(p_name), p_token, p_password_hash, p_recovery_hash, p_now)
  RETURNING * INTO v_user;

  RETURN jsonb_build_object(
    'token', v_user.token,
    'inviteCode', v_couple.invite_code,
    'user', jsonb_build_object('id', v_user.id, 'name', v_user.name, 'mood', NULL, 'moodAt', NULL)
  );
END;
$$;

-- 3. Update Login Step 1: cek status lockout + kembalikan hash (tanpa token!)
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
    'password_hash', v_match.password,
    'recovery_hash', v_match.recovery_hash,
    'failed_attempts', COALESCE(v_match.failed_attempts, 0),
    'locked_until', COALESCE(v_match.locked_until, 0)
  );
END;
$$;

-- 4. Catat percobaan gagal & kunci akun 15 menit setelah 5x salah
CREATE OR REPLACE FUNCTION public.app_auth_record_failure(p_user_id UUID, p_now BIGINT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fails INT;
  v_lock BIGINT := 0;
BEGIN
  UPDATE public.users
  SET failed_attempts = COALESCE(failed_attempts, 0) + 1,
      locked_until = CASE WHEN COALESCE(failed_attempts, 0) + 1 >= 5 THEN p_now + 900000 ELSE COALESCE(locked_until, 0) END
  WHERE id = p_user_id
  RETURNING failed_attempts, locked_until INTO v_fails, v_lock;

  RETURN jsonb_build_object('failed_attempts', v_fails, 'locked_until', v_lock);
END;
$$;

-- 5. Update Login Step 2: reset failed_attempts saat berhasil & dukung recovery_hash
CREATE OR REPLACE FUNCTION public.app_auth_login_step2(
  p_couple_id UUID,
  p_matched_user_id UUID,
  p_expected_hash TEXT,
  p_name TEXT,
  p_password_hash TEXT,
  p_token TEXT,
  p_now BIGINT,
  p_recovery_hash TEXT DEFAULT NULL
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
    IF NOT FOUND THEN RAISE EXCEPTION 'Akun tidak ditemukan'; END IF;
    IF COALESCE(v_user.locked_until, 0) > p_now THEN
      RAISE EXCEPTION 'Akun dikunci sementara. Coba lagi nanti.';
    END IF;
    IF v_user.password IS NOT NULL AND v_user.password IS DISTINCT FROM p_expected_hash THEN
      RAISE EXCEPTION 'Kata sandi salah';
    END IF;
    UPDATE public.users
    SET password = COALESCE(p_password_hash, password),
        failed_attempts = 0,
        locked_until = 0
    WHERE id = v_user.id;
  ELSE
    SELECT count(*) INTO v_count FROM public.users WHERE couple_id = p_couple_id;
    IF v_count >= 2 THEN
      RAISE EXCEPTION 'Ruang ini sudah penuh. Masukkan nama panggilan dan kata sandi akunmu yang terdaftar.';
    END IF;
    INSERT INTO public.users (couple_id, name, token, password, recovery_hash, created_at)
    VALUES (p_couple_id, trim(p_name), p_token, p_password_hash, p_recovery_hash, p_now)
    RETURNING * INTO v_user;
  END IF;

  RETURN jsonb_build_object(
    'token', v_user.token,
    'inviteCode', v_couple.invite_code,
    'user', jsonb_build_object('id', v_user.id, 'name', v_user.name, 'mood', v_user.mood, 'moodAt', v_user.mood_at)
  );
END;
$$;

-- 6. Reset Password dengan Kode Pemulihan (rotasi token + rotasi kode pemulihan 1x pakai)
CREATE OR REPLACE FUNCTION public.app_auth_reset_password(
  p_couple_id UUID,
  p_user_id UUID,
  p_expected_recovery_hash TEXT,
  p_new_password_hash TEXT,
  p_new_token TEXT,
  p_new_recovery_hash TEXT,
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
  SELECT * INTO v_couple FROM public.couples WHERE id = p_couple_id LIMIT 1;
  SELECT * INTO v_user FROM public.users WHERE id = p_user_id AND couple_id = p_couple_id LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'Akun tidak ditemukan'; END IF;
  IF COALESCE(v_user.locked_until, 0) > p_now THEN
    RAISE EXCEPTION 'Akun dikunci sementara. Coba lagi nanti.';
  END IF;
  IF v_user.recovery_hash IS NULL OR v_user.recovery_hash IS DISTINCT FROM p_expected_recovery_hash THEN
    RAISE EXCEPTION 'Kode pemulihan salah atau belum dibuat.';
  END IF;

  UPDATE public.users
  SET password = p_new_password_hash,
      token = p_new_token,
      recovery_hash = p_new_recovery_hash,
      failed_attempts = 0,
      locked_until = 0
  WHERE id = v_user.id
  RETURNING * INTO v_user;

  RETURN jsonb_build_object(
    'token', v_user.token,
    'inviteCode', v_couple.invite_code,
    'user', jsonb_build_object('id', v_user.id, 'name', v_user.name, 'mood', v_user.mood, 'moodAt', v_user.mood_at)
  );
END;
$$;

-- 7. Buat / Perbarui Kode Pemulihan saat sedang login
CREATE OR REPLACE FUNCTION public.app_user_set_recovery(p_token TEXT, p_recovery_hash TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_me public.users;
BEGIN
  v_me := public._nookly_auth_user(p_token);
  UPDATE public.users SET recovery_hash = p_recovery_hash WHERE id = v_me.id;
  RETURN jsonb_build_object('ok', true);
END;
$$;
