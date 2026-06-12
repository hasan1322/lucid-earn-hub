import { useState } from "react";
import { ArrowDownToLine, ExternalLink, History } from "lucide-react";
import { toast } from "sonner";

const methods = [
  { n: "USDT BEP20", e: "💚", price: 1.0, c: "from-emerald-500/40 to-green-600/30" },
  { n: "TON Coin", e: "💎", price: 5.42, c: "from-sky-500/40 to-blue-600/30" },
];

const history = [
  { d: "2026-06-10", amt: "$0.25", net: "USDT BEP20", tx: "0x8a3f...c21d", status: "Paid" },
  { d: "2026-06-05", amt: "$0.18", net: "TON", tx: "EQDa1...9k2x", status: "Paid" },
  { d: "2026-05-30", amt: "$0.10", net: "USDT BEP20", tx: "0x91be...7e44", status: "Pending" },
];

export function WalletScreen({ balance, points }: { balance: number; points: number }) {
  const [selected, setSelected] = useState(methods[0]);
  const [amount, setAmount] = useState("0.05");

  return (
    <div className="px-4 pb-4 space-y-4">
      <div className="text-center mt-2">
        <h2 className="font-display font-black text-2xl text-gradient-neon">WALLET</h2>
      </div>

      {/* Balance */}
      <div className="glass-gold rounded-3xl p-5 text-center relative overflow-hidden neon-gold">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,215,100,0.25),transparent_60%)]" />
        <div className="relative">
          <div className="text-[11px] uppercase tracking-widest text-foreground/70">
            Available Balance
          </div>
          <div className="font-display font-black text-5xl text-gradient-gold mt-1 shimmer-text">
            ${balance.toFixed(4)}
          </div>
          <div className="text-xs text-foreground/70 mt-1">
            💎 {points.toLocaleString()} pts
          </div>
        </div>
      </div>

      {/* Converter */}
      <div className="glass rounded-3xl p-4 space-y-3">
        <div className="font-display font-bold text-sm flex items-center gap-2">
          <ArrowDownToLine size={16} className="text-[--neon-green]" /> Withdraw
        </div>

        <div className="grid grid-cols-2 gap-2">
          {methods.map((m) => (
            <button
              key={m.n}
              onClick={() => setSelected(m)}
              className={`glass rounded-2xl p-3 text-left transition ${
                selected.n === m.n ? "neon-green ring-1 ring-[--neon-green]/60" : ""
              }`}
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.c} flex items-center justify-center text-2xl mb-1`}>
                {m.e}
              </div>
              <div className="font-bold text-sm">{m.n}</div>
              <div className="text-[10px] text-foreground/60">
                ${m.price.toFixed(2)} live
              </div>
            </button>
          ))}
        </div>

        <div className="glass rounded-2xl p-3 space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-foreground/60">
            Amount (USD)
          </label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            className="w-full bg-transparent font-display font-black text-2xl text-gradient-gold outline-none"
          />
          <div className="flex justify-between text-[11px] text-foreground/60">
            <span>Min $0.05</span>
            <span>Fee $0.01 + 5%</span>
          </div>
          <input
            placeholder={`Your ${selected.n} address`}
            className="w-full glass rounded-xl px-3 py-2.5 text-xs outline-none placeholder:text-foreground/40"
          />
        </div>

        <button
          onClick={() => toast.success("Withdrawal request submitted!")}
          className="w-full btn-3d-green text-white rounded-2xl py-3.5 font-display font-black text-sm uppercase tracking-wider neon-green"
        >
          Confirm Withdraw
        </button>
      </div>

      {/* History */}
      <div className="glass rounded-3xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <History size={16} className="text-[--neon-blue]" />
          <span className="font-display font-bold text-sm">Withdraw History</span>
        </div>
        {history.map((h, i) => (
          <div key={i} className="flex items-center gap-3 py-2.5 border-t border-white/5 first:border-0">
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm">{h.amt} <span className="text-[10px] text-foreground/60 font-normal">· {h.net}</span></div>
              <div className="text-[10px] text-foreground/50 truncate">{h.d} · TxID {h.tx}</div>
            </div>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                h.status === "Paid"
                  ? "bg-[--neon-green]/20 text-[--neon-green]"
                  : "bg-[--gold]/20 text-[--gold]"
              }`}
            >
              {h.status}
            </span>
            <button className="glass rounded-lg p-1.5">
              <ExternalLink size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
