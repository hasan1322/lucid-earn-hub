import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { telegramAuth } from "@/lib/telegram-auth.functions";

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready?: () => void;
        expand?: () => void;
        initData?: string;
        initDataUnsafe?: {
          start_param?: string;
          user?: { id: number; username?: string; first_name?: string };
        };
        setHeaderColor?: (c: string) => void;
        setBackgroundColor?: (c: string) => void;
      };
    };
  }
}

export type AuthStatus = "loading" | "ready" | "error" | "outside_telegram";

export function useTelegramAuth() {
  const auth = useServerFn(telegramAuth);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : undefined;
        try {
          tg?.ready?.();
          tg?.expand?.();
          tg?.setHeaderColor?.("#0a0420");
          tg?.setBackgroundColor?.("#0a0420");
        } catch {}

        // Already signed in?
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          if (!cancelled) {
            setUserId(session.user.id);
            setStatus("ready");
          }
          return;
        }

        const initData = tg?.initData;
        if (!initData) {
          if (!cancelled) {
            setError("Please open this Mini App from inside Telegram.");
            setStatus("outside_telegram");
          }
          return;
        }

        const res = await auth({
          data: {
            initData,
            startParam: tg?.initDataUnsafe?.start_param ?? null,
          },
        });

        const { error: vErr } = await supabase.auth.verifyOtp({
          email: res.email,
          token_hash: res.token_hash,
          type: "magiclink",
        });
        if (vErr) throw vErr;

        if (!cancelled) {
          setUserId(res.user_id ?? null);
          setStatus("ready");
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Authentication failed";
        if (!cancelled) {
          setError(msg);
          setStatus("error");
        }
      }
    })();
    return () => { cancelled = true; };
  }, [auth]);

  return { status, error, userId };
}
