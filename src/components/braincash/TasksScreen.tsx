import { Check, Copy, Users, ExternalLink } from "lucide-react";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { listTasks, completeTask } from "@/lib/tasks.functions";
import { getReferralStats } from "@/lib/referral.functions";

export function TasksScreen({
  userId,
  telegramId,
}: {
  userId: string | null;
  telegramId: number | null;
}) {
  const fetchTasks = useServerFn(listTasks);
  const fetchStats = useServerFn(getReferralStats);
  const completeFn = useServerFn(completeTask);
  const qc = useQueryClient();
  const [opened, setOpened] = useState<Record<string, number>>({});

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", userId],
    queryFn: () => fetchTasks(),
    enabled: !!userId,
  });
  const { data: stats } = useQuery({
    queryKey: ["referral_stats", userId],
    queryFn: () => fetchStats(),
    enabled: !!userId,
  });

  const mutation = useMutation({
    mutationFn: (taskId: string) => completeFn({ data: { task_id: taskId } }),
    onSuccess: (res) => {
      toast.success(`+${res.reward} 💎 earned!`);
      qc.invalidateQueries({ queryKey: ["tasks", userId] });
      qc.invalidateQueries({ queryKey: ["profile", userId] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
  });

  const refLink = telegramId
    ? `https://t.me/Brain_cashbot/braincash?startapp=ref${telegramId}`
    : "https://t.me/Brain_cashbot";

  const handleStart = (t: { id: string; target_url: string }) => {
    setOpened((o) => ({ ...o, [t.id]: Date.now() }));
    try {
      const tg = (window as any)?.Telegram?.WebApp;
      if (tg?.openTelegramLink && /t\.me\//.test(t.target_url)) tg.openTelegramLink(t.target_url);
      else if (tg?.openLink && /^https?:\/\//.test(t.target_url)) tg.openLink(t.target_url);
      else window.open(t.target_url, "_blank");
    } catch {
      window.open(t.target_url, "_blank");
    }
  };

  const handleClaim = (taskId: string) => {
    const openedAt = opened[taskId];
    if (!openedAt) {
      toast.error("Open the task first");
      return;
    }
    if (Date.now() - openedAt < 6000) {
      toast.error("Stay on the link for a few seconds…");
      return;
    }
    mutation.mutate(taskId);
  };

  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="text-center mt-2">
        <h2 className="font-display font-black text-2xl text-gradient-neon">TASKS & REFERRAL</h2>
      </div>

      <div className="glass rounded-3xl p-4 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[--neon-purple]/30 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl btn-3d flex items-center justify-center text-3xl animate-float">
              👥
            </div>
            <div>
              <div className="font-display font-black text-base text-gradient-neon">
                INVITE FRIENDS
              </div>
              <div className="text-xs text-foreground/70">
                Earn <span className="text-gradient-gold font-bold">10% lifetime</span> commission
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            <Stat label="Friends" value={String(stats?.friends ?? 0)} />
            <Stat label="Earned" value={`${stats?.earned ?? 0}💎`} />
            <Stat label="USDT" value={`$${(stats?.usdt ?? 0).toFixed(4)}`} />
          </div>

          <div className="mt-3 glass rounded-2xl p-2 flex items-center gap-2">
            <span className="text-xs text-foreground/70 truncate flex-1 pl-1">{refLink}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(refLink);
                toast.success("Referral link copied!");
              }}
              className="btn-3d text-white rounded-xl px-3 py-1.5 text-xs font-display font-bold flex items-center gap-1"
            >
              <Copy size={12} /> Copy
            </button>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                const url = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent("🧠 Join Brain Cash — play, earn USDT!")}`;
                try {
                  (window as any)?.Telegram?.WebApp?.openTelegramLink?.(url) ?? window.open(url, "_blank");
                } catch {
                  window.open(url, "_blank");
                }
              }}
              className="flex-1 btn-3d-green rounded-xl py-2.5 font-display font-black text-xs uppercase"
            >
              Share on Telegram
            </button>
            <button className="glass rounded-xl px-3 text-xs font-bold flex items-center gap-1">
              <Users size={14} /> History
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs uppercase tracking-widest text-foreground/60 px-1">Tasks</div>
        {isLoading && (
          <div className="text-center text-sm text-foreground/60 py-6">Loading tasks…</div>
        )}
        {!isLoading && tasks.length === 0 && (
          <div className="glass rounded-2xl p-6 text-center text-sm text-foreground/60">
            No tasks yet. Admin can add them from the admin panel.
          </div>
        )}
        {tasks.map((t) => (
          <div key={t.id} className="glass rounded-2xl p-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-2xl">
              {t.emoji ?? "🎯"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm truncate">{t.title}</div>
              <div className="text-[11px] text-gradient-gold font-bold">+{t.reward} 💎</div>
            </div>
            {t.done ? (
              <div className="w-9 h-9 rounded-full btn-3d-green flex items-center justify-center">
                <Check size={16} className="text-white" />
              </div>
            ) : opened[t.id] ? (
              <button
                disabled={mutation.isPending}
                onClick={() => handleClaim(t.id)}
                className="btn-3d-gold rounded-xl px-3 py-2 text-xs font-display font-bold uppercase disabled:opacity-60"
              >
                Claim
              </button>
            ) : (
              <button
                onClick={() => handleStart(t)}
                className="btn-3d text-white rounded-xl px-3 py-2 text-xs font-display font-bold uppercase flex items-center gap-1"
              >
                <ExternalLink size={12} /> Go
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl py-2 text-center">
      <div className="text-[10px] uppercase text-foreground/60">{label}</div>
      <div className="font-display font-bold text-sm mt-0.5">{value}</div>
    </div>
  );
}
