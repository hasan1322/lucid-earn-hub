import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  telegram_id: number | null;
  username: string | null;
  points: number;
  referral_code: string | null;
  is_admin: boolean;
};

export function useProfile(userId: string | null) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const [{ data: p }, { data: roles }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, telegram_id, username, points, referral_code")
          .eq("id", userId)
          .maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", userId),
      ]);
      if (cancelled) return;
      if (p) {
        setProfile({
          id: p.id,
          telegram_id: p.telegram_id as number | null,
          username: p.username,
          points: p.points ?? 0,
          referral_code: p.referral_code,
          is_admin: !!roles?.some((r) => r.role === "admin"),
        });
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return { profile, loading, setProfile };
}
