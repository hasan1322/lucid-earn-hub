import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Schema = z.object({
  ad_block_id: z.string().uuid(),
  fingerprint: z.string().min(4).max(200).optional().nullable(),
});

const COOLDOWN_SECONDS = 25;
const DAILY_CAP = 200;

export const claimAdReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Schema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    // Load ad block
    const { data: block, error: bErr } = await supabaseAdmin
      .from("ad_blocks")
      .select("id, name, network, enabled, reward_min, reward_max")
      .eq("id", data.ad_block_id)
      .maybeSingle();
    if (bErr) throw new Error(bErr.message);
    if (!block || !block.enabled) throw new Error("Ad block not available");

    // Cooldown: last claim of this block by this user
    const cutoff = new Date(Date.now() - COOLDOWN_SECONDS * 1000).toISOString();
    const { count: recent } = await supabaseAdmin
      .from("ads_log")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("ad_block_id", block.id)
      .gte("created_at", cutoff);
    if ((recent ?? 0) > 0) {
      throw new Error(`Cooldown active. Try again in ${COOLDOWN_SECONDS}s.`);
    }

    // Daily cap
    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const { count: today } = await supabaseAdmin
      .from("ads_log")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", dayStart.toISOString());
    if ((today ?? 0) >= DAILY_CAP) {
      throw new Error(`Daily limit reached (${DAILY_CAP} ads). Come back tomorrow.`);
    }

    const reward =
      block.reward_min +
      Math.floor(Math.random() * Math.max(1, block.reward_max - block.reward_min + 1));

    // Log ad view
    const { error: logErr } = await supabaseAdmin.from("ads_log").insert({
      user_id: userId,
      ad_block_id: block.id,
      network: block.network,
      reward,
      fingerprint: data.fingerprint ?? null,
    });
    if (logErr) throw new Error(logErr.message);

    // Credit points
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("points, total_earned")
      .eq("id", userId)
      .maybeSingle();
    const newPoints = (profile?.points ?? 0) + reward;
    const newTotal = (profile?.total_earned ?? 0) + reward;
    await supabaseAdmin
      .from("profiles")
      .update({ points: newPoints, total_earned: newTotal })
      .eq("id", userId);

    await supabaseAdmin.from("points_log").insert({
      user_id: userId,
      amount: reward,
      source: "ad_view",
      meta: { ad_block_id: block.id, network: block.network },
    });

    return { reward, points: newPoints };
  });
