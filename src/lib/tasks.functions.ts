import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const listTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: tasks }, { data: done }] = await Promise.all([
      supabaseAdmin
        .from("tasks")
        .select("id, title, description, emoji, task_type, target_url, reward, is_partner, sort_order")
        .eq("active", true)
        .order("sort_order", { ascending: true }),
      supabaseAdmin.from("user_tasks").select("task_id").eq("user_id", context.userId),
    ]);
    const doneSet = new Set((done ?? []).map((d) => d.task_id));
    return (tasks ?? []).map((t) => ({ ...t, done: doneSet.has(t.id) }));
  });

export const completeTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ task_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = context.userId;

    const { data: task } = await supabaseAdmin
      .from("tasks")
      .select("id, reward, active, title")
      .eq("id", data.task_id)
      .maybeSingle();
    if (!task || !task.active) throw new Error("Task not available");

    const { data: already } = await supabaseAdmin
      .from("user_tasks")
      .select("id")
      .eq("user_id", userId)
      .eq("task_id", task.id)
      .maybeSingle();
    if (already) throw new Error("Already completed");

    const { error: insErr } = await supabaseAdmin
      .from("user_tasks")
      .insert({ user_id: userId, task_id: task.id });
    if (insErr) throw new Error(insErr.message);

    const { data: p } = await supabaseAdmin
      .from("profiles")
      .select("points, total_earned, referrer_id")
      .eq("id", userId)
      .maybeSingle();
    const reward = Number(task.reward);
    await supabaseAdmin
      .from("profiles")
      .update({
        points: (p?.points ?? 0) + reward,
        total_earned: (p?.total_earned ?? 0) + reward,
      })
      .eq("id", userId);
    await supabaseAdmin.from("points_log").insert({
      user_id: userId,
      amount: reward,
      source: "task",
      meta: { task_id: task.id, title: task.title },
    });

    // 10% lifetime referral commission
    if (p?.referrer_id) {
      const commission = Math.max(1, Math.floor(reward * 0.1));
      const { data: ref } = await supabaseAdmin
        .from("profiles")
        .select("points, total_earned")
        .eq("id", p.referrer_id)
        .maybeSingle();
      if (ref) {
        await supabaseAdmin
          .from("profiles")
          .update({
            points: (ref.points ?? 0) + commission,
            total_earned: (ref.total_earned ?? 0) + commission,
          })
          .eq("id", p.referrer_id);
        await supabaseAdmin.from("points_log").insert({
          user_id: p.referrer_id,
          amount: commission,
          source: "referral_commission",
          meta: { from_user: userId, source_type: "task" },
        });
        await supabaseAdmin.rpc;
        await supabaseAdmin
          .from("referrals")
          .update({ commission_earned: commission, tasks_completed: true })
          .eq("referrer_id", p.referrer_id)
          .eq("referred_id", userId);
      }
    }

    return { reward };
  });

// ===== Admin =====
const TaskInput = z.object({
  id: z.string().uuid().optional().nullable(),
  title: z.string().min(1).max(200),
  description: z.string().max(500).nullable().optional(),
  emoji: z.string().max(8).nullable().optional(),
  task_type: z.enum(["join_channel", "join_group", "open_bot", "view_post", "partner"]),
  target_url: z.string().min(1).max(500),
  reward: z.number().int().min(1).max(100000),
  is_partner: z.boolean().default(false),
  active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

async function assertAdmin(supabase: any, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
}

export const adminListTasks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(context.supabase, context.userId);
    const { data } = await supabaseAdmin
      .from("tasks")
      .select("*")
      .order("sort_order", { ascending: true });
    return data ?? [];
  });

export const upsertTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => TaskInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(context.supabase, context.userId);
    const payload = {
      title: data.title,
      description: data.description ?? null,
      emoji: data.emoji ?? "🎯",
      task_type: data.task_type,
      target_url: data.target_url,
      reward: data.reward,
      is_partner: data.is_partner,
      active: data.active,
      sort_order: data.sort_order,
    };
    if (data.id) {
      const { error } = await supabaseAdmin.from("tasks").update(payload).eq("id", data.id);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    const { data: row, error } = await supabaseAdmin
      .from("tasks")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const deleteTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await assertAdmin(context.supabase, context.userId);
    const { error } = await supabaseAdmin.from("tasks").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
