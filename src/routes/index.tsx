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
import { useTelegramAuth } from "@/hooks/use-telegram-auth";
import { useProfile } from "@/hooks/use-profile";
import { AdminPanel } from "./admin";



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
  ssr: false,
  component: BrainCash,
});

function BrainCash() {
  const { status, error, userId } = useTelegramAuth();

  if (status === "loading") return <LoadingScreen />;
  if (status === "outside_telegram") return <OutsideTelegramScreen />;
  if (status === "error") return <ErrorScreen message={error ?? "Auth failed"} />;

  return <AppShell userId={userId} />;
}

function AppShell({ userId }: { userId: string | null }) {
  const { profile } = useProfile(userId);
  const [tab, setTab] = useState<TabKey>("home");
  const points = profile?.points ?? 0;
  const balance = points / 10000;

  const earn = (_p: number) => {
    /* local UI bump replaced by real DB credit + profile refetch */
  };

  if (profile?.is_admin) {
    return <AdminPanel />;
  }

  return (
    <div className="relative min-h-screen pb-24 max-w-md mx-auto">
      <FloatingCoins />
      <div className="relative z-10">
        <Header balance={balance} points={points} />
        <main>
          {tab === "home" && <HomeScreen points={points} balance={balance} onNav={setTab} />}
          {tab === "games" && <GamesScreen />}
          {tab === "ads" && <AdsScreen userId={userId} />}
          {tab === "tasks" && <TasksScreen onEarn={earn} telegramId={profile?.telegram_id ?? null} />}
          {tab === "wallet" && <WalletScreen points={points} balance={balance} />}
        </main>
      </div>

      <BottomNav active={tab} onChange={setTab} />
      <Toaster position="top-center" />
    </div>
  );
}


function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-6">
      <div className="text-6xl animate-bounce">🧠</div>
      <div className="text-xl font-bold tracking-wide">Brain Cash</div>
      <div className="flex gap-2">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse [animation-delay:120ms]" />
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse [animation-delay:240ms]" />
      </div>
      <div className="text-sm text-muted-foreground">Connecting to Telegram…</div>
    </div>
  );
}

function OutsideTelegramScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-6 text-center gap-4">
      <div className="text-6xl">📱</div>
      <h1 className="text-2xl font-bold">Open inside Telegram</h1>
      <p className="text-sm text-muted-foreground max-w-xs">
        Brain Cash is a Telegram Mini App. Open it from your Telegram bot to start earning USDT.
      </p>
    </div>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-6 text-center gap-4">
      <div className="text-6xl">⚠️</div>
      <h1 className="text-xl font-bold">Sign-in failed</h1>
      <p className="text-sm text-muted-foreground max-w-xs">{message}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
