import { createServerFn } from "@tanstack/react-start";
import { createHmac } from "node:crypto";
import { z } from "zod";

const InputSchema = z.object({
  initData: z.string().min(1).max(8000),
  startParam: z.string().max(200).optional().nullable(),
});

function verifyInitData(initData: string, botToken: string): URLSearchParams | null {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const computed = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
  if (computed !== hash) return null;

  const authDate = parseInt(params.get("auth_date") ?? "0", 10);
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;
  return params;
}

export const telegramAuth = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => InputSchema.parse(d))
  .handler(async ({ data }) => {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    if (!botToken) throw new Error("TELEGRAM_BOT_TOKEN not configured");

    const verified = verifyInitData(data.initData, botToken);
    if (!verified) throw new Error("Invalid Telegram signature");

    const userRaw = verified.get("user");
    if (!userRaw) throw new Error("Missing user payload");
    const tgUser = JSON.parse(userRaw) as {
      id: number;
      username?: string;
      first_name?: string;
      last_name?: string;
      photo_url?: string;
      language_code?: string;
      is_premium?: boolean;
    };
    if (!tgUser.id) throw new Error("Missing Telegram user id");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = `tg_${tgUser.id}@braincash.app`;

    const { data: existing } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("telegram_id", tgUser.id)
      .maybeSingle();

    let userId = existing?.id as string | undefined;

    if (!userId) {
      const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: { telegram_id: tgUser.id, username: tgUser.username ?? null },
      });
      if (createErr || !created.user) {
        throw new Error(createErr?.message ?? "createUser failed");
      }
      userId = created.user.id;

      let referrerId: string | null = null;
      const startParam = data.startParam ?? verified.get("start_param");
      if (startParam && /^[a-f0-9]{8}$/.test(startParam)) {
        const { data: ref } = await supabaseAdmin
          .from("profiles")
          .select("id")
          .eq("referral_code", startParam)
          .maybeSingle();
        if (ref && ref.id !== userId) referrerId = ref.id;
      }

      await supabaseAdmin.from("profiles").insert({
        id: userId,
        telegram_id: tgUser.id,
        username: tgUser.username ?? null,
        first_name: tgUser.first_name ?? null,
        last_name: tgUser.last_name ?? null,
        avatar_url: tgUser.photo_url ?? null,
        language_code: tgUser.language_code ?? null,
        is_premium: !!tgUser.is_premium,
        referrer_id: referrerId,
        points: 100,
        total_earned: 100,
      });
      await supabaseAdmin.from("points_log").insert({
        user_id: userId,
        amount: 100,
        source: "signup_bonus",
        meta: {},
      });
      const ADMIN_TG_IDS = new Set<number>([5419054691]);
      const role = ADMIN_TG_IDS.has(tgUser.id) ? "admin" : "user";
      await supabaseAdmin.from("user_roles").insert({ user_id: userId, role });

      if (referrerId) {
        await supabaseAdmin.from("referrals").insert({
          referrer_id: referrerId,
          referred_id: userId,
        });
      }
    } else {
      await supabaseAdmin
        .from("profiles")
        .update({
          username: tgUser.username ?? null,
          first_name: tgUser.first_name ?? null,
          last_name: tgUser.last_name ?? null,
          avatar_url: tgUser.photo_url ?? null,
          is_premium: !!tgUser.is_premium,
          last_seen_at: new Date().toISOString(),
        })
        .eq("id", userId);
    }

    const { data: link, error: linkErr } = await supabaseAdmin.auth.admin.generateLink({
      type: "magiclink",
      email,
    });
    if (linkErr || !link?.properties?.hashed_token) {
      throw new Error(linkErr?.message ?? "generateLink failed");
    }

    return {
      email,
      token_hash: link.properties.hashed_token as string,
      user_id: userId,
    };
  });
