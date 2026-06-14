-- ============================================================
-- BrainCash - Full Schema Migration for new Supabase project
-- Run this in: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.point_source AS ENUM ('ad','task','referral','referral_commission','game','withdraw','admin_adjust','signup_bonus');
CREATE TYPE public.task_type AS ENUM ('join_channel','join_group','view_post','open_bot','partner');
CREATE TYPE public.withdraw_network AS ENUM ('USDT_BEP20','TON');
CREATE TYPE public.withdraw_status AS ENUM ('pending','approved','rejected','paid');

-- ============ HELPER FUNCTIONS ============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id            uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_id   bigint NOT NULL UNIQUE,
  username      text,
  first_name    text,
  last_name     text,
  avatar_url    text,
  language_code text,
  is_premium    boolean NOT NULL DEFAULT false,
  points        bigint  NOT NULL DEFAULT 0,
  total_earned  bigint  NOT NULL DEFAULT 0,
  referrer_id   uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  referral_code text NOT NULL UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  banned        boolean NOT NULL DEFAULT false,
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_profiles_telegram_id ON public.profiles(telegram_id);
CREATE INDEX idx_profiles_referrer_id ON public.profiles(referrer_id);
CREATE INDEX idx_profiles_points_desc ON public.profiles(points DESC);
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ USER_ROLES ============
CREATE TABLE public.user_roles (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role       public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- ============ TASKS ============
CREATE TABLE public.tasks (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title          text NOT NULL,
  description    text,
  emoji          text,
  task_type      public.task_type NOT NULL,
  target_url     text NOT NULL,
  target_chat_id text,
  reward         bigint NOT NULL,
  is_partner     boolean NOT NULL DEFAULT false,
  active         boolean NOT NULL DEFAULT true,
  sort_order     integer NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ USER_TASKS ============
CREATE TABLE public.user_tasks (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id      uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, task_id)
);
GRANT SELECT ON public.user_tasks TO authenticated;
GRANT ALL ON public.user_tasks TO service_role;
ALTER TABLE public.user_tasks ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_user_tasks_user ON public.user_tasks(user_id);

-- ============ REFERRALS ============
CREATE TABLE public.referrals (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_id       uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  bonus_paid        boolean NOT NULL DEFAULT false,
  tasks_completed   boolean NOT NULL DEFAULT false,
  commission_earned bigint  NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_referrals_referrer ON public.referrals(referrer_id);

-- ============ ADS_LOG ============
CREATE TABLE public.ads_log (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  network     text NOT NULL,
  reward      bigint NOT NULL,
  fingerprint text,
  ip          text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ads_log TO authenticated;
GRANT ALL ON public.ads_log TO service_role;
ALTER TABLE public.ads_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_ads_log_user_created ON public.ads_log(user_id, created_at DESC);

-- ============ AD_BLOCKS ============
CREATE TABLE public.ad_blocks (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot       integer NOT NULL UNIQUE CHECK (slot BETWEEN 1 AND 4),
  name       text NOT NULL,
  emoji      text NOT NULL DEFAULT '📺',
  network    text,
  script_url text,
  zone_id    text,
  reward_min integer NOT NULL DEFAULT 4,
  reward_max integer NOT NULL DEFAULT 8,
  enabled    boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ad_blocks TO authenticated;
GRANT ALL ON public.ad_blocks TO service_role;
ALTER TABLE public.ad_blocks ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER ad_blocks_updated_at BEFORE UPDATE ON public.ad_blocks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ POINTS_LOG ============
CREATE TABLE public.points_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount     bigint NOT NULL,
  source     public.point_source NOT NULL,
  meta       jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.points_log TO authenticated;
GRANT ALL ON public.points_log TO service_role;
ALTER TABLE public.points_log ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_points_log_user_created ON public.points_log(user_id, created_at DESC);

-- ============ WITHDRAWALS ============
CREATE TABLE public.withdrawals (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  network        public.withdraw_network NOT NULL,
  address        text NOT NULL,
  amount_usd     numeric NOT NULL,
  amount_points  bigint NOT NULL,
  fee_usd        numeric NOT NULL,
  net_amount_usd numeric NOT NULL,
  status         public.withdraw_status NOT NULL DEFAULT 'pending',
  tx_id          text,
  admin_note     text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  processed_at   timestamptz
);
GRANT SELECT, INSERT, UPDATE ON public.withdrawals TO authenticated;
GRANT ALL ON public.withdrawals TO service_role;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_withdrawals_user ON public.withdrawals(user_id, created_at DESC);
CREATE INDEX idx_withdrawals_status ON public.withdrawals(status);

-- ============ RLS POLICIES ============

-- profiles
CREATE POLICY "Own profile read"     ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Leaderboard read"     ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin profile read"   ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin profile manage" ON public.profiles FOR ALL    TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_roles
CREATE POLICY "Own roles read"      ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin roles manage"  ON public.user_roles FOR ALL    TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- tasks
CREATE POLICY "Active tasks read"   ON public.tasks FOR SELECT TO authenticated USING (active = true);
CREATE POLICY "Admin tasks manage"  ON public.tasks FOR ALL    TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_tasks
CREATE POLICY "Own user_tasks"      ON public.user_tasks FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin user_tasks"    ON public.user_tasks FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- referrals
CREATE POLICY "Own referrals"       ON public.referrals FOR SELECT TO authenticated USING (auth.uid() = referrer_id OR auth.uid() = referred_id);
CREATE POLICY "Admin referrals"     ON public.referrals FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ads_log
CREATE POLICY "Own ads log"         ON public.ads_log FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin ads log"       ON public.ads_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ad_blocks
CREATE POLICY "anyone authenticated can read enabled ad_blocks"
  ON public.ad_blocks FOR SELECT TO authenticated USING (true);
CREATE POLICY "admins manage ad_blocks"
  ON public.ad_blocks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- points_log
CREATE POLICY "Own points log"      ON public.points_log FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin points log"    ON public.points_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- withdrawals
CREATE POLICY "Own withdrawals read"     ON public.withdrawals FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own withdrawals insert"   ON public.withdrawals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'pending');
CREATE POLICY "Admin withdrawals manage" ON public.withdrawals FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ DEFAULT AD BLOCKS ============
INSERT INTO public.ad_blocks (slot, name, emoji, network, reward_min, reward_max, enabled) VALUES
  (1, 'Monetag', '🎬', 'monetag', 4, 8, true),
  (2, 'Adsgram', '📺', 'adsgram', 4, 8, true),
  (3, 'Onclicka', '💎', 'onclicka', 3, 6, true),
  (4, 'Custom',   '⭐', 'custom',   3, 6, false)
ON CONFLICT (slot) DO NOTHING;

-- ✅ Done. Verify with:  SELECT table_name FROM information_schema.tables WHERE table_schema='public';
