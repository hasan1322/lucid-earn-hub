import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const UpsertSchema = z.object({
  slot: z.number().int().min(1).max(4),
  name: z.string().min(1).max(80),
  emoji: z.string().min(1).max(8),
  network: z.string().max(80).nullable().optional(),
  script_url: z.string().max(500).nullable().optional(),
  zone_id: z.string().max(120).nullable().optional(),
  reward_min: z.number().int().min(0).max(1000),
  reward_max: z.number().int().min(0).max(1000),
  enabled: z.boolean(),
});

export const listAdBlocks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("ad_blocks")
      .select("*")
      .order("slot", { ascending: true });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const upsertAdBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => UpsertSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("ad_blocks")
      .upsert(
        {
          slot: data.slot,
          name: data.name,
          emoji: data.emoji,
          network: data.network ?? null,
          script_url: data.script_url ?? null,
          zone_id: data.zone_id ?? null,
          reward_min: data.reward_min,
          reward_max: Math.max(data.reward_max, data.reward_min),
          enabled: data.enabled,
        },
        { onConflict: "slot" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });
