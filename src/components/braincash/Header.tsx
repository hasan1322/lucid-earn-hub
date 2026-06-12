import logoAsset from "@/assets/brain-cash-logo.png.asset.json";
import { Bell, Settings } from "lucide-react";

export function Header({ balance, points }: { balance: number; points: number }) {
  return (
    <header className="relative z-10 px-4 pt-4 pb-3 flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-[--neon-green] blur-md opacity-50 animate-pulse-glow" />
          <img
            src={logoAsset.url}
            alt="Brain Cash"
            className="relative w-11 h-11 rounded-full object-cover ring-2 ring-[--neon-green]/60"
          />
        </div>
        <div>
          <div className="font-display font-black text-base leading-none text-gradient-neon">
            BRAIN CASH
          </div>
          <div className="text-[10px] text-foreground/60 uppercase tracking-widest">
            Play · Earn · Reward
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="glass-gold rounded-full pl-2 pr-3 py-1 flex items-center gap-1.5">
          <span className="text-base">💎</span>
          <span className="font-display font-bold text-sm text-gradient-gold">
            {points.toLocaleString()}
          </span>
        </div>
        <button className="glass rounded-full p-2">
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
}
