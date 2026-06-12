import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Profile = {
  id: string;
  telegram_id: number | null;
  username: string | null;
  points: number;
  total_earned: number;
  referral_code: string | null;
  is_admin: boolean;
};

export function useProfile(userId: string | null) {
  const query = useQuery({
    queryKey: ["profile", userId],
    enabled: !!userId,
    queryFn: async (): Promise<Profile | null> => {
      if (!userId) return null;
      const [{ data: p }, { data: roles }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, telegram_id, username, points, total_earned, referral_code")
          .eq("id", userId)
          .maybeSingle(),
        supabase.from("user_roles").select("role").eq("user_id", userId),
      ]);
      if (!p) return null;
      return {
        id: p.id,
        telegram_id: p.telegram_id as number | null,
        username: p.username,
        points: p.points ?? 0,
        total_earned: p.total_earned ?? 0,
        referral_code: p.referral_code,
        is_admin: !!roles?.some((r) => r.role === "admin"),
      };
    },
  });
  return { profile: query.data ?? null, loading: query.isLoading };
}
