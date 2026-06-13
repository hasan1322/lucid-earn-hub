import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getReferralStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const [{ count: friends }, { data: commissionRows }] = await Promise.all([
      supabaseAdmin
        .from("referrals")
        .select("id", { count: "exact", head: true })
        .eq("referrer_id", userId),
      supabaseAdmin
        .from("points_log")
        .select("amount")
        .eq("user_id", userId)
        .eq("source", "referral_commission"),
    ]);

    const earned = (commissionRows ?? []).reduce((s, r) => s + Number(r.amount ?? 0), 0);
    return {
      friends: friends ?? 0,
      earned, // in 💎
      usdt: +(earned / 10000).toFixed(4),
    };
  });
