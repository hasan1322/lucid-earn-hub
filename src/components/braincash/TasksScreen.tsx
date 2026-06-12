import { Check, Copy, Users } from "lucide-react";
import { toast } from "sonner";

const tasks = [
  { e: "📢", t: "Join Official Channel", r: 50, done: true },
  { e: "👥", t: "Join Community Group", r: 50, done: false },
  { e: "👁️", t: "View Latest Post", r: 20, done: false },
  { e: "🤖", t: "Open Partner Bot", r: 30, done: false },
  { e: "🎯", t: "Partner Task #1", r: 40, done: false },
  { e: "💼", t: "Partner Task #2", r: 40, done: false },
];

export function TasksScreen({
  onEarn,
  telegramId,
}: {
  onEarn: (pts: number) => void;
  telegramId: number | null;
}) {
  const refLink = telegramId
    ? `https://t.me/Brain_cashbot/braincash/play?start=ref${telegramId}`
    : "https://t.me/Brain_cashbot";


  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="text-center mt-2">
        <h2 className="font-display font-black text-2xl text-gradient-neon">TASKS & REFERRAL</h2>
      </div>

      {/* Referral hero */}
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
                Earn <span className="text-gradient-gold font-bold">150 💎</span> + 10% lifetime
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            <Stat label="Friends" value="24" />
            <Stat label="Earned" value="3,600💎" />
            <Stat label="Commission" value="$0.36" />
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
            <button className="flex-1 btn-3d-green rounded-xl py-2.5 font-display font-black text-xs uppercase">
              Share on Telegram
            </button>
            <button className="glass rounded-xl px-3 text-xs font-bold flex items-center gap-1">
              <Users size={14} /> History
            </button>
          </div>
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-2">
        <div className="text-xs uppercase tracking-widest text-foreground/60 px-1">
          Daily Tasks
        </div>
        {tasks.map((tk) => (
          <div key={tk.t} className="glass rounded-2xl p-3 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-2xl">
              {tk.e}
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm">{tk.t}</div>
              <div className="text-[11px] text-gradient-gold font-bold">+{tk.r} 💎</div>
            </div>
            {tk.done ? (
              <div className="w-9 h-9 rounded-full btn-3d-green flex items-center justify-center">
                <Check size={16} className="text-white" />
              </div>
            ) : (
              <button
                onClick={() => {
                  onEarn(tk.r);
                  toast.success(`+${tk.r} 💎 task completed!`);
                }}
                className="btn-3d text-white rounded-xl px-3 py-2 text-xs font-display font-bold uppercase"
              >
                Start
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
