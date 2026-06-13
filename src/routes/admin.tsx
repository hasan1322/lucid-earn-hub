import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Save, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useTelegramAuth } from "@/hooks/use-telegram-auth";
import { useProfile } from "@/hooks/use-profile";
import { listAdBlocks, upsertAdBlock } from "@/lib/ad-blocks.functions";
import { adminListTasks, upsertTask, deleteTask } from "@/lib/tasks.functions";

export const Route = createFileRoute("/admin")({
  ssr: false,
  component: AdminPage,
});

type Block = {
  slot: number;
  name: string;
  emoji: string;
  network: string | null;
  script_url: string | null;
  zone_id: string | null;
  reward_min: number;
  reward_max: number;
  enabled: boolean;
};

const blank = (slot: number): Block => ({
  slot,
  name: `Ad Block ${slot}`,
  emoji: "📺",
  network: "",
  script_url: "",
  zone_id: "",
  reward_min: 4,
  reward_max: 8,
  enabled: true,
});

function AdminPage() {
  const { status, userId } = useTelegramAuth();
  const { profile, loading } = useProfile(userId);

  if (status !== "ready" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-foreground/70">
        Loading…
      </div>
    );
  }
  if (!profile?.is_admin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="text-xl font-bold">Admins only</h1>
        <p className="text-sm text-foreground/60">
          This panel is reserved for the Brain Cash team.
        </p>
        <Link to="/" className="mt-3 underline text-sm">
          ← Back to app
        </Link>
      </div>
    );
  }

  return <AdminPanel />;
}

export function AdminPanel() {
  const [section, setSection] = useState<"ads" | "tasks">("ads");

  return (
    <div className="min-h-screen pb-12 max-w-md mx-auto px-4 pt-4">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/" className="glass rounded-full p-2">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="font-display font-black text-xl text-gradient-neon">ADMIN PANEL</h1>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={() => setSection("ads")}
          className={`rounded-xl py-2 text-xs font-display font-bold uppercase ${
            section === "ads" ? "btn-3d text-white" : "glass"
          }`}
        >
          Ad Blocks
        </button>
        <button
          onClick={() => setSection("tasks")}
          className={`rounded-xl py-2 text-xs font-display font-bold uppercase ${
            section === "tasks" ? "btn-3d text-white" : "glass"
          }`}
        >
          Tasks
        </button>
      </div>

      {section === "ads" ? <AdBlocksSection /> : <TasksSection />}
      <Toaster position="top-center" />
    </div>
  );
}

function AdBlocksSection() {
  const fetchList = useServerFn(listAdBlocks);
  const saveFn = useServerFn(upsertAdBlock);
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ["ad_blocks_admin"],
    queryFn: () => fetchList(),
  });

  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    const base = [1, 2, 3, 4].map((slot) => {
      const existing = data?.find((d) => d.slot === slot);
      return existing
        ? ({
            ...existing,
            network: existing.network ?? "",
            script_url: existing.script_url ?? "",
            zone_id: existing.zone_id ?? "",
          } as Block)
        : blank(slot);
    });
    setBlocks(base);
  }, [data]);

  const save = useMutation({
    mutationFn: (b: Block) => saveFn({ data: b }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ad_blocks_admin"] });
      qc.invalidateQueries({ queryKey: ["ad_blocks_public"] });
      toast.success("Saved");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  const update = (i: number, patch: Partial<Block>) =>
    setBlocks((b) => b.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

  return (
    <div className="space-y-4">
      <p className="text-xs text-foreground/60">Configure up to 4 ad networks.</p>
      {blocks.map((b, i) => (
        <div key={b.slot} className="glass rounded-2xl p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-display font-bold text-sm">Slot #{b.slot}</div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={b.enabled}
                onChange={(e) => update(i, { enabled: e.target.checked })}
              />
              Enabled
            </label>
          </div>
          <div className="grid grid-cols-[60px_1fr] gap-2">
            <Field label="Emoji" value={b.emoji} onChange={(v) => update(i, { emoji: v })} />
            <Field label="Name" value={b.name} onChange={(v) => update(i, { name: v })} />
          </div>
          <Field label="Network key" value={b.network ?? ""} onChange={(v) => update(i, { network: v })} placeholder="adgamer / monetag / gigapub" />
          <Field label="Script URL" value={b.script_url ?? ""} onChange={(v) => update(i, { script_url: v })} placeholder="https://…sdk.js" />
          <Field label="Zone / Block ID" value={b.zone_id ?? ""} onChange={(v) => update(i, { zone_id: v })} placeholder="e.g. 12345" />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Reward min 💎" type="number" value={String(b.reward_min)} onChange={(v) => update(i, { reward_min: parseInt(v) || 0 })} />
            <Field label="Reward max 💎" type="number" value={String(b.reward_max)} onChange={(v) => update(i, { reward_max: parseInt(v) || 0 })} />
          </div>
          <button
            disabled={save.isPending}
            onClick={() => save.mutate(b)}
            className="btn-3d text-white rounded-xl w-full py-2.5 font-display font-bold text-xs uppercase flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save size={14} /> Save Slot {b.slot}
          </button>
        </div>
      ))}
    </div>
  );
}

type TaskRow = {
  id?: string;
  title: string;
  description: string | null;
  emoji: string;
  task_type: "join_channel" | "join_group" | "open_bot" | "view_post" | "partner";
  target_url: string;
  reward: number;
  is_partner: boolean;
  active: boolean;
  sort_order: number;
};

const blankTask = (): TaskRow => ({
  title: "",
  description: "",
  emoji: "🎯",
  task_type: "join_channel",
  target_url: "",
  reward: 50,
  is_partner: false,
  active: true,
  sort_order: 0,
});

function TasksSection() {
  const fetchList = useServerFn(adminListTasks);
  const saveFn = useServerFn(upsertTask);
  const delFn = useServerFn(deleteTask);
  const qc = useQueryClient();

  const { data: tasks = [] } = useQuery({
    queryKey: ["admin_tasks"],
    queryFn: () => fetchList(),
  });

  const [draft, setDraft] = useState<TaskRow | null>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin_tasks"] });
    qc.invalidateQueries({ queryKey: ["tasks"] });
  };

  const save = useMutation({
    mutationFn: (t: TaskRow) =>
      saveFn({
        data: {
          id: t.id ?? null,
          title: t.title,
          description: t.description,
          emoji: t.emoji,
          task_type: t.task_type,
          target_url: t.target_url,
          reward: Number(t.reward),
          is_partner: t.is_partner,
          active: t.active,
          sort_order: Number(t.sort_order),
        },
      }),
    onSuccess: () => {
      toast.success("Task saved");
      setDraft(null);
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Save failed"),
  });

  const del = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => {
      toast.success("Deleted");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Delete failed"),
  });

  const update = (p: Partial<TaskRow>) => setDraft((d) => (d ? { ...d, ...p } : d));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-foreground/60">Manage user tasks.</p>
        <button
          onClick={() => setDraft(blankTask())}
          className="btn-3d-green rounded-xl px-3 py-1.5 text-xs font-display font-bold uppercase flex items-center gap-1"
        >
          <Plus size={12} /> New
        </button>
      </div>

      {draft && (
        <div className="glass rounded-2xl p-3 space-y-2 border border-[--neon-purple]/40">
          <div className="font-display font-bold text-sm">{draft.id ? "Edit Task" : "New Task"}</div>
          <Field label="Title" value={draft.title} onChange={(v) => update({ title: v })} />
          <Field label="Description" value={draft.description ?? ""} onChange={(v) => update({ description: v })} />
          <div className="grid grid-cols-[60px_1fr] gap-2">
            <Field label="Emoji" value={draft.emoji} onChange={(v) => update({ emoji: v })} />
            <label className="block">
              <span className="text-[10px] uppercase tracking-wider text-foreground/60">Type</span>
              <select
                value={draft.task_type}
                onChange={(e) => update({ task_type: e.target.value as TaskRow["task_type"] })}
                className="w-full mt-1 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
              >
                <option value="join_channel">Join channel</option>
                <option value="join_group">Join group</option>
                <option value="open_bot">Open bot</option>
                <option value="view_post">View post</option>
                <option value="partner">Partner</option>
              </select>
            </label>
          </div>
          <Field label="Target URL" value={draft.target_url} onChange={(v) => update({ target_url: v })} placeholder="https://t.me/..." />
          <div className="grid grid-cols-2 gap-2">
            <Field label="Reward 💎" type="number" value={String(draft.reward)} onChange={(v) => update({ reward: parseInt(v) || 0 })} />
            <Field label="Sort order" type="number" value={String(draft.sort_order)} onChange={(v) => update({ sort_order: parseInt(v) || 0 })} />
          </div>
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft.active} onChange={(e) => update({ active: e.target.checked })} />
              Active
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft.is_partner} onChange={(e) => update({ is_partner: e.target.checked })} />
              Partner
            </label>
          </div>
          <div className="flex gap-2">
            <button
              disabled={save.isPending}
              onClick={() => save.mutate(draft)}
              className="btn-3d text-white rounded-xl flex-1 py-2 font-display font-bold text-xs uppercase disabled:opacity-60"
            >
              <Save size={12} className="inline mr-1" /> Save
            </button>
            <button
              onClick={() => setDraft(null)}
              className="glass rounded-xl px-4 py-2 font-display font-bold text-xs uppercase"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {tasks.map((t: any) => (
          <div key={t.id} className="glass rounded-2xl p-3 flex items-center gap-2">
            <div className="text-2xl">{t.emoji ?? "🎯"}</div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm truncate">{t.title}</div>
              <div className="text-[11px] text-foreground/60">
                +{t.reward}💎 · {t.task_type} {t.active ? "" : "· OFF"}
              </div>
            </div>
            <button
              onClick={() =>
                setDraft({
                  id: t.id,
                  title: t.title,
                  description: t.description ?? "",
                  emoji: t.emoji ?? "🎯",
                  task_type: t.task_type,
                  target_url: t.target_url,
                  reward: t.reward,
                  is_partner: !!t.is_partner,
                  active: !!t.active,
                  sort_order: t.sort_order ?? 0,
                })
              }
              className="glass rounded-lg px-2 py-1 text-[11px] font-bold"
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (confirm(`Delete "${t.title}"?`)) del.mutate(t.id);
              }}
              className="rounded-lg p-1.5 bg-red-500/20 text-red-300"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wider text-foreground/60">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-[--neon-purple]"
      />
    </label>
  );
}
