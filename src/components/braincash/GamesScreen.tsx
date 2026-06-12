import { Lock, Play } from "lucide-react";

const games = [
  { n: "2048", e: "🔢", c: "from-amber-500/40 to-orange-600/30", reward: 20, hot: true },
  { n: "Memory Match", e: "🧠", c: "from-purple-500/40 to-fuchsia-600/30", reward: 25, hot: true },
  { n: "Tile Connect", e: "🀄", c: "from-emerald-500/40 to-teal-600/30", reward: 18 },
  { n: "Sudoku", e: "🔡", c: "from-sky-500/40 to-blue-600/30", reward: 30 },
  { n: "Color Match", e: "🎨", c: "from-pink-500/40 to-rose-600/30", reward: 15 },
  { n: "Block Puzzle", e: "🧩", c: "from-indigo-500/40 to-purple-600/30", reward: 22 },
  { n: "Maze", e: "🌀", c: "from-cyan-500/40 to-blue-600/30", reward: 28 },
  { n: "Daily Challenge", e: "🏆", c: "from-yellow-500/40 to-amber-600/30", reward: 100, locked: false, hot: true },
];

export function GamesScreen() {
  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="text-center mt-2">
        <h2 className="font-display font-black text-2xl text-gradient-neon">3D PUZZLE ARENA</h2>
        <p className="text-xs text-foreground/60 mt-1">
          Play smart · Earn 💎 · Convert to USDT
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {games.map((g) => (
          <button
            key={g.n}
            className="glass rounded-3xl p-3 relative overflow-hidden group active:scale-95 transition"
          >
            {g.hot && (
              <span className="absolute top-2 right-2 text-[9px] font-black bg-gradient-to-r from-orange-500 to-red-500 px-1.5 py-0.5 rounded-full uppercase neon-gold">
                🔥 Hot
              </span>
            )}
            <div
              className={`relative w-full aspect-square rounded-2xl bg-gradient-to-br ${g.c} flex items-center justify-center mb-2 overflow-hidden`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.3),transparent_50%)]" />
              <span className="text-6xl drop-shadow-2xl animate-float" style={{ animationDelay: `${Math.random()}s` }}>
                {g.e}
              </span>
              {g.locked && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur flex items-center justify-center">
                  <Lock className="text-white" size={28} />
                </div>
              )}
            </div>
            <div className="text-left">
              <div className="font-display font-bold text-sm leading-tight">{g.n}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-foreground/60 uppercase">Reward</span>
                <span className="text-xs font-bold text-gradient-gold">+{g.reward}💎</span>
              </div>
            </div>
            <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full btn-3d flex items-center justify-center opacity-0 group-active:opacity-100">
              <Play size={14} className="text-white ml-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
