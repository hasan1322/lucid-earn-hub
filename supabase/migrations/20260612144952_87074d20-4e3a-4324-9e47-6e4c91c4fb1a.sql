
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.point_source AS ENUM ('ad', 'task', 'referral', 'referral_commission', 'game', 'withdraw', 'admin_adjust', 'signup_bonus');
CREATE TYPE public.withdraw_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE public.withdraw_network AS ENUM ('USDT_BEP20', 'TON');
CREATE TYPE public.task_type AS ENUM ('join_channel', 'join_group', 'view_post', 'open_bot', 'partner');

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  telegram_id BIGINT UNIQUE NOT NULL,
  username TEXT,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  language_code TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  points BIGINT NOT NULL DEFAULT 0,
  total_earned BIGINT NOT NULL DEFAULT 0,
  referrer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  referral_code TEXT UNIQUE NOT NULL DEFAULT substr(md5(random()::text), 1, 8),
  banned BOOLEAN NOT NULL DEFAULT false,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_profiles_telegram_id ON public.profiles(telegram_id);
CREATE INDEX idx_profiles_referrer_id ON public.profiles(referrer_id);
CREATE INDEX idx_profiles_points_desc ON public.profiles(points DESC);

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ============ USER ROLES (separate, security-critical) ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- ============ POINTS LOG ============
CREATE TABLE public.points_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  source public.point_source NOT NULL,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_points_log_user_created ON public.points_log(user_id, created_at DESC);
GRANT SELECT ON public.points_log TO authenticated;
GRANT ALL ON public.points_log TO service_role;
ALTER TABLE public.points_log ENABLE ROW LEVEL SECURITY;

-- ============ ADS LOG (anti-cheat) ============
CREATE TABLE public.ads_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  network TEXT NOT NULL,
  reward BIGINT NOT NULL,
  fingerprint TEXT,
  ip TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ads_log_user_created ON public.ads_log(user_id, created_at DESC);
GRANT SELECT ON public.ads_log TO authenticated;
GRANT ALL ON public.ads_log TO service_role;
ALTER TABLE public.ads_log ENABLE ROW LEVEL SECURITY;

-- ============ TASKS ============
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  emoji TEXT,
  task_type public.task_type NOT NULL,
  target_url TEXT NOT NULL,
  target_chat_id TEXT,
  reward BIGINT NOT NULL,
  is_partner BOOLEAN NOT NULL DEFAULT false,
  active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, task_id)
);
CREATE INDEX idx_user_tasks_user ON public.user_tasks(user_id);
GRANT SELECT ON public.user_tasks TO authenticated;
GRANT ALL ON public.user_tasks TO service_role;
ALTER TABLE public.user_tasks ENABLE ROW LEVEL SECURITY;

-- ============ REFERRALS ============
CREATE TABLE public.referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referred_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bonus_paid BOOLEAN NOT NULL DEFAULT false,
  tasks_completed BOOLEAN NOT NULL DEFAULT false,
  commission_earned BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(referred_id)
);
CREATE INDEX idx_referrals_referrer ON public.referrals(referrer_id);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

-- ============ WITHDRAWALS ============
CREATE TABLE public.withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  network public.withdraw_network NOT NULL,
  address TEXT NOT NULL,
  amount_usd NUMERIC(12, 4) NOT NULL,
  amount_points BIGINT NOT NULL,
  fee_usd NUMERIC(12, 4) NOT NULL,
  net_amount_usd NUMERIC(12, 4) NOT NULL,
  status public.withdraw_status NOT NULL DEFAULT 'pending',
  tx_id TEXT,
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);
CREATE INDEX idx_withdrawals_user ON public.withdrawals(user_id, created_at DESC);
CREATE INDEX idx_withdrawals_status ON public.withdrawals(status);
GRANT SELECT, INSERT ON public.withdrawals TO authenticated;
GRANT ALL ON public.withdrawals TO service_role;
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;

-- ============ RLS POLICIES ============
-- profiles: read own + leaderboard (top 100); update own non-sensitive fields
CREATE POLICY "Own profile read" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Leaderboard read" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin profile read" ON public.profiles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin profile manage" ON public.profiles
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_roles: users see own roles only; admins manage
CREATE POLICY "Own roles read" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin roles manage" ON public.user_roles
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- points_log: own history; admins see all
CREATE POLICY "Own points log" ON public.points_log
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin points log" ON public.points_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- ads_log: own; admins all
CREATE POLICY "Own ads log" ON public.ads_log
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin ads log" ON public.ads_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- tasks: all signed-in users see active tasks; admins manage
CREATE POLICY "Active tasks read" ON public.tasks
  FOR SELECT TO authenticated USING (active = true);
CREATE POLICY "Admin tasks manage" ON public.tasks
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- user_tasks: own; admins all
CREATE POLICY "Own user_tasks" ON public.user_tasks
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admin user_tasks" ON public.user_tasks
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- referrals: see referrals where I'm referrer or referred
CREATE POLICY "Own referrals" ON public.referrals
  FOR SELECT TO authenticated USING (auth.uid() = referrer_id OR auth.uid() = referred_id);
CREATE POLICY "Admin referrals" ON public.referrals
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- withdrawals: own + insert own; admins see/update all
CREATE POLICY "Own withdrawals read" ON public.withdrawals
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own withdrawals insert" ON public.withdrawals
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND status = 'pending');
CREATE POLICY "Admin withdrawals manage" ON public.withdrawals
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ TRIGGERS ============
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_tasks_updated BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ SEED TASKS ============
INSERT INTO public.tasks (title, emoji, task_type, target_url, reward, sort_order) VALUES
  ('Join Brain Cash Channel', '📢', 'join_channel', 'https://t.me/braincash_channel', 50, 1),
  ('Join Community Group',    '👥', 'join_group',   'https://t.me/braincash_group',   50, 2),
  ('View Latest Post',        '👁️', 'view_post',    'https://t.me/braincash_channel/1', 20, 3),
  ('Open Partner Bot',        '🤖', 'open_bot',     'https://t.me/SomePartnerBot',    30, 4);
