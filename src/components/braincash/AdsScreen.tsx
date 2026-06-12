import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Play, Tv, Zap } from "lucide-react";
import { toast } from "sonner";
import { listAdBlocks } from "@/lib/ad-blocks.functions";
import { claimAdReward } from "@/lib/ads-reward.functions";

export function AdsScreen({ userId }: { userId: string | null }) {
  const fetchList = useServerFn(listAdBlocks);
  const claim = useServerFn(claimAdReward);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["ad_blocks_public"],
    queryFn: () => fetchList(),
  });
  const [pending, setPending] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (blockId: string) =>
      claim({ data: { ad_block_id: blockId, fingerprint: getFingerprint() } }),
    onSuccess: (res) => {
      toast.success(`+${res.reward} 💎 earned!`);
      qc.invalidateQueries({ queryKey: ["profile", userId] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed"),
    onSettled: () => setPending(null),
  });

  const blocks = (data ?? []).filter((b) => b.enabled);

  const watch = (block: { id: string; name: string }) => {
    setPending(block.name);
    // Simulate ad view duration
    setTimeout(() => mutation.mutate(block.id), 1800);
  };

  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="text-center mt-2">
        <h2 className="font-display font-black text-2xl text-gradient-neon">WATCH & EARN</h2>
        <p className="text-xs text-foreground/60 mt-1">
          ~15-20 ads = 100 💎 = $0.01 USDT
        </p>
      </div>

      <div className="glass-gold rounded-3xl p-4 flex items-center gap-3 neon-gold">
        <div className="w-14 h-14 rounded-2xl btn-3d-gold flex items-center justify-center text-3xl animate-float">
          🚀
        </div>
        <div className="flex-1">
          <div className="font-display font-black text-base text-gradient-gold">
            BOOST MODE × 2
          </div>
          <div className="text-xs text-foreground/80">Double rewards for next 10 ads</div>
        </div>
        <button className="btn-3d-gold px-3 py-2 rounded-xl text-xs font-display font-black">
          Activate
        </button>
      </div>

      {isLoading && (
        <div className="text-center text-sm text-foreground/60 py-6">Loading ad blocks…</div>
      )}
      {!isLoading && blocks.length === 0 && (
        <div className="glass rounded-2xl p-6 text-center text-sm text-foreground/60">
          No ad blocks enabled yet. Admin can add them from the admin panel.
        </div>
      )}

      <div className="space-y-2.5">
        {blocks.map((nw) => (
          <div key={nw.id} className="glass rounded-2xl p-3 flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/40 to-indigo-600/30 flex items-center justify-center text-3xl shadow-inner">
              {nw.emoji}
            </div>
            <div className="flex-1">
              <div className="font-display font-bold text-sm flex items-center gap-1.5">
                {nw.name} <Tv size={12} className="text-foreground/40" />
              </div>
              <div className="text-[11px] text-foreground/60 flex items-center gap-1">
                <Zap size={10} className="text-[--gold]" /> +{nw.reward_min}-{nw.reward_max} 💎 per view
              </div>
            </div>
            <button
              disabled={pending === nw.name}
              onClick={() => watch(nw)}
              className="btn-3d text-white rounded-xl px-4 py-2.5 font-display font-bold text-xs uppercase flex items-center gap-1 disabled:opacity-60"
            >
              {pending === nw.name ? (
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Play size={12} /> Watch
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function getFingerprint(): string {
  try {
    const tg = (window as any)?.Telegram?.WebApp?.initDataUnsafe?.user?.id;
    return `${tg ?? "web"}-${navigator.userAgent.slice(0, 40)}`;
  } catch {
    return "unknown";
  }
}
