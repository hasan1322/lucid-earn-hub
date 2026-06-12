import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { useTelegramAuth } from "@/hooks/use-telegram-auth";
import { useProfile } from "@/hooks/use-profile";
import { listAdBlocks, upsertAdBlock } from "@/lib/ad-blocks.functions";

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
        ? ({ ...existing, network: existing.network ?? "", script_url: existing.script_url ?? "", zone_id: existing.zone_id ?? "" } as Block)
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
    <div className="min-h-screen pb-12 max-w-md mx-auto px-4 pt-4">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/" className="glass rounded-full p-2">
          <ArrowLeft size={18} />
        </Link>
        <h1 className="font-display font-black text-xl text-gradient-neon">
          AD BLOCKS ADMIN
        </h1>
      </div>
      <p className="text-xs text-foreground/60 mb-4">
        Configure up to 4 ad networks. Users will see only enabled blocks.
      </p>

      <div className="space-y-4">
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
              <Field
                label="Reward min 💎"
                type="number"
                value={String(b.reward_min)}
                onChange={(v) => update(i, { reward_min: parseInt(v) || 0 })}
              />
              <Field
                label="Reward max 💎"
                type="number"
                value={String(b.reward_max)}
                onChange={(v) => update(i, { reward_max: parseInt(v) || 0 })}
              />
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
      <Toaster position="top-center" />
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
