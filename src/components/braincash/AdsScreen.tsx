import { useState } from "react";
import { Play, Tv, Zap } from "lucide-react";
import { toast } from "sonner";

const networks = [
  { n: "AdGamer", e: "🎮", reward: "4-8", c: "from-purple-500/40 to-indigo-600/30" },
  { n: "Monetag", e: "📺", reward: "5-7", c: "from-rose-500/40 to-red-600/30" },
  { n: "Gigapub", e: "⚡", reward: "4-6", c: "from-amber-500/40 to-orange-600/30" },
  { n: "Rewarded Video", e: "🎬", reward: "6-8", c: "from-emerald-500/40 to-green-600/30" },
  { n: "Interstitial", e: "🖼️", reward: "3-5", c: "from-sky-500/40 to-blue-600/30" },
  { n: "Loading Ads", e: "⏳", reward: "2-4", c: "from-fuchsia-500/40 to-pink-600/30" },
];

export function AdsScreen({ onEarn }: { onEarn: (pts: number) => void }) {
  const [loading, setLoading] = useState<string | null>(null);

  const watch = (name: string) => {
    setLoading(name);
    setTimeout(() => {
      const reward = 4 + Math.floor(Math.random() * 5);
      onEarn(reward);
      toast.success(`+${reward} 💎 earned from ${name}!`, {
        style: { background: "rgba(20,10,40,0.95)", color: "#fff", border: "1px solid rgba(168,85,247,0.5)" },
      });
      setLoading(null);
    }, 1800);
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

      <div className="space-y-2.5">
        {networks.map((nw) => (
          <div key={nw.n} className="glass rounded-2xl p-3 flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${nw.c} flex items-center justify-center text-3xl shadow-inner`}
            >
              {nw.e}
            </div>
            <div className="flex-1">
              <div className="font-display font-bold text-sm flex items-center gap-1.5">
                {nw.n} <Tv size={12} className="text-foreground/40" />
              </div>
              <div className="text-[11px] text-foreground/60 flex items-center gap-1">
                <Zap size={10} className="text-[--gold]" /> +{nw.reward} 💎 per view
              </div>
            </div>
            <button
              disabled={loading === nw.n}
              onClick={() => watch(nw.n)}
              className="btn-3d text-white rounded-xl px-4 py-2.5 font-display font-bold text-xs uppercase flex items-center gap-1 disabled:opacity-60"
            >
              {loading === nw.n ? (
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
