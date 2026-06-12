import heroAsset from "@/assets/brain-cash-hero.png.asset.json";
import { ArrowRight, Flame, Gift, Trophy, Zap } from "lucide-react";
import type { TabKey } from "./BottomNav";

export function HomeScreen({
  points,
  balance,
  onNav,
}: {
  points: number;
  balance: number;
  onNav: (k: TabKey) => void;
}) {
  return (
    <div className="px-4 space-y-5 pb-4">
      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden glass neon-purple">
        <img src={heroAsset.url} alt="Brain Cash" className="w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
        <button
          onClick={() => onNav("ads")}
          className="btn-3d-gold absolute bottom-3 left-1/2 -translate-x-1/2 px-6 py-2.5 rounded-full font-display font-black text-sm uppercase tracking-wider shimmer-text"
        >
          ⚡ Start Earning USDT
        </button>
      </div>

      {/* Balance card */}
      <div className="glass rounded-3xl p-4 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-[--neon-green]/20 blur-2xl" />
        <div className="flex justify-between items-start relative">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-foreground/60">
              Total Balance
            </div>
            <div className="font-display font-black text-3xl text-gradient-gold mt-1">
              ${balance.toFixed(4)}
            </div>
            <div className="text-xs text-foreground/70 mt-0.5">
              💎 {points.toLocaleString()} pts · 100 pts = $0.01
            </div>
          </div>
          <button
            onClick={() => onNav("wallet")}
            className="btn-3d-green text-white rounded-2xl px-4 py-2.5 font-display font-bold text-xs uppercase flex items-center gap-1"
          >
            Withdraw <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4">
          {[
            { l: "Today", v: "+248", i: <Flame size={14} className="text-orange-400" /> },
            { l: "Rank", v: "#1.2K", i: <Trophy size={14} className="text-[--gold]" /> },
            { l: "Streak", v: "7 🔥", i: <Zap size={14} className="text-[--neon-blue]" /> },
          ].map((s) => (
            <div key={s.l} className="glass rounded-2xl px-2 py-2 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] uppercase text-foreground/60">
                {s.i} {s.l}
              </div>
              <div className="font-display font-bold text-sm mt-0.5">{s.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { e: "🎮", l: "Games", t: "games" as TabKey, c: "from-purple-500/40 to-fuchsia-500/30" },
          { e: "📺", l: "Watch", t: "ads" as TabKey, c: "from-rose-500/40 to-red-500/30" },
          { e: "📋", l: "Tasks", t: "tasks" as TabKey, c: "from-sky-500/40 to-cyan-500/30" },
          { e: "👥", l: "Refer", t: "tasks" as TabKey, c: "from-emerald-500/40 to-green-500/30" },
        ].map((a) => (
          <button
            key={a.l}
            onClick={() => onNav(a.t)}
            className="glass rounded-2xl p-2.5 flex flex-col items-center gap-1 active:scale-95 transition"
          >
            <div
              className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${a.c} flex items-center justify-center text-2xl shadow-inner animate-float`}
              style={{ animationDelay: `${Math.random()}s` }}
            >
              {a.e}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider">{a.l}</span>
          </button>
        ))}
      </div>

      {/* Daily challenge */}
      <div className="glass rounded-3xl p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[--neon-purple]/20 via-transparent to-[--neon-blue]/20" />
        <div className="relative flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl btn-3d-gold flex items-center justify-center text-3xl animate-float">
            🎁
          </div>
          <div className="flex-1">
            <div className="font-display font-bold text-sm">Daily Challenge</div>
            <div className="text-xs text-foreground/70">
              Watch 20 ads · Win <span className="text-gradient-gold font-bold">500 💎</span>
            </div>
            <div className="mt-1.5 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[--neon-green] to-[--gold] rounded-full"
                style={{ width: "35%" }}
              />
            </div>
          </div>
          <Gift size={20} className="text-[--gold]" />
        </div>
      </div>

      {/* Leaderboard preview */}
      <div className="glass rounded-3xl p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="font-display font-bold flex items-center gap-2">
            <Trophy size={16} className="text-[--gold]" /> Top Players
          </div>
          <button className="text-xs text-[--neon-green] font-bold">View All →</button>
        </div>
        {[
          { r: 1, n: "CryptoKing", p: "12,450", e: "👑" },
          { r: 2, n: "BrainMaster", p: "9,820", e: "🥈" },
          { r: 3, n: "PuzzlePro", p: "7,610", e: "🥉" },
        ].map((p) => (
          <div
            key={p.r}
            className="flex items-center gap-3 py-2 border-t border-white/5 first:border-0"
          >
            <span className="text-xl">{p.e}</span>
            <div className="flex-1">
              <div className="font-bold text-sm">{p.n}</div>
              <div className="text-[11px] text-foreground/60">Rank #{p.r}</div>
            </div>
            <div className="text-gradient-gold font-display font-bold text-sm">
              {p.p} 💎
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
