import { Gamepad2, Home, Tv, Users, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabKey = "home" | "games" | "ads" | "tasks" | "wallet";

const tabs: { key: TabKey; label: string; icon: typeof Home }[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "games", label: "Games", icon: Gamepad2 },
  { key: "ads", label: "Ads", icon: Tv },
  { key: "tasks", label: "Refer", icon: Users },
  { key: "wallet", label: "Wallet", icon: Wallet },
];

export function BottomNav({ active, onChange }: { active: TabKey; onChange: (k: TabKey) => void }) {
  return (
    <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-md">
      <div className="glass rounded-3xl px-2 py-2 flex justify-between items-center">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          return (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={cn(
                "flex-1 flex flex-col items-center gap-0.5 py-1.5 px-1 rounded-2xl transition-all",
                isActive && "btn-3d neon-purple scale-105"
              )}
            >
              <Icon
                size={20}
                className={cn(
                  "transition-colors",
                  isActive ? "text-white" : "text-foreground/60"
                )}
              />
              <span
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider",
                  isActive ? "text-white" : "text-foreground/60"
                )}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
