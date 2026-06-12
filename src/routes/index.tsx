import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { FloatingCoins } from "@/components/braincash/FloatingCoins";
import { Header } from "@/components/braincash/Header";
import { BottomNav, type TabKey } from "@/components/braincash/BottomNav";
import { HomeScreen } from "@/components/braincash/HomeScreen";
import { GamesScreen } from "@/components/braincash/GamesScreen";
import { AdsScreen } from "@/components/braincash/AdsScreen";
import { TasksScreen } from "@/components/braincash/TasksScreen";
import { WalletScreen } from "@/components/braincash/WalletScreen";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Brain Cash — Play · Earn · Reward USDT" },
      {
        name: "description",
        content:
          "Brain Cash Telegram Mini App: play 3D puzzle games, watch ads, complete tasks, and withdraw real USDT.",
      },
      { property: "og:title", content: "🧠 Brain Cash — Earn USDT" },
      { property: "og:description", content: "Play smart games, earn USDT instantly." },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: BrainCash,
});

function BrainCash() {
  const [tab, setTab] = useState<TabKey>("home");
  const [points, setPoints] = useState(2480);
  const balance = points / 10000; // 100 pts = $0.01

  const earn = (p: number) => setPoints((x) => x + p);

  return (
    <div className="relative min-h-screen pb-24 max-w-md mx-auto">
      <FloatingCoins />
      <div className="relative z-10">
        <Header balance={balance} points={points} />
        <main>
          {tab === "home" && <HomeScreen points={points} balance={balance} onNav={setTab} />}
          {tab === "games" && <GamesScreen />}
          {tab === "ads" && <AdsScreen onEarn={earn} />}
          {tab === "tasks" && <TasksScreen onEarn={earn} />}
          {tab === "wallet" && <WalletScreen points={points} balance={balance} />}
        </main>
      </div>
      <BottomNav active={tab} onChange={setTab} />
      <Toaster position="top-center" />
    </div>
  );
}
