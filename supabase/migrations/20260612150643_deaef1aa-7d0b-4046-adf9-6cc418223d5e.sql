
CREATE TABLE public.ad_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot int NOT NULL UNIQUE CHECK (slot BETWEEN 1 AND 4),
  name text NOT NULL,
  emoji text NOT NULL DEFAULT '📺',
  network text,
  script_url text,
  zone_id text,
  reward_min int NOT NULL DEFAULT 4,
  reward_max int NOT NULL DEFAULT 8,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ad_blocks TO authenticated;
GRANT ALL ON public.ad_blocks TO service_role;

ALTER TABLE public.ad_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone authenticated can read enabled ad_blocks"
  ON public.ad_blocks FOR SELECT TO authenticated USING (true);

CREATE POLICY "admins manage ad_blocks"
  ON public.ad_blocks FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_ad_blocks_updated
  BEFORE UPDATE ON public.ad_blocks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.ad_blocks (slot, name, emoji, network, reward_min, reward_max) VALUES
  (1, 'AdGamer', '🎮', 'adgamer', 4, 8),
  (2, 'Monetag', '📺', 'monetag', 5, 7),
  (3, 'Gigapub', '⚡', 'gigapub', 4, 6),
  (4, 'Rewarded Video', '🎬', 'rewarded', 6, 8);
