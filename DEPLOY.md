# 🚀 BrainCash → GitHub + Netlify Deployment Guide

This guide migrates the app from Lovable Cloud to **your own Supabase project + Netlify hosting**.

---

## 1️⃣ Your Supabase Project

```
Project URL:  https://byxinrlqdsdqkywsoqlu.supabase.co
Anon Key:     sb_publishable_F2VtJI5wylD7Y1hFbaBW9w_bXzpHqtE
DB Host:      db.byxinrlqdsdqkywsoqlu.supabase.co
```

You still need:
- **Service Role Key** → Supabase Dashboard → Settings → API → `service_role` (secret)
- **DB Password** → the password you set when creating the project

---

## 2️⃣ Run the Database Migration

Open Supabase Dashboard → **SQL Editor** → New Query → paste the entire contents of **`supabase-schema.sql`** (in this repo) → **Run**.

This creates:
- 5 enums (`app_role`, `point_source`, `task_type`, `withdraw_network`, `withdraw_status`)
- 9 tables (profiles, user_roles, tasks, user_tasks, referrals, ads_log, ad_blocks, points_log, withdrawals)
- All RLS policies, indexes, foreign keys
- `has_role()` and `set_updated_at()` functions

---

## 3️⃣ Configure Supabase Auth

Dashboard → **Authentication → Providers → Email**:
- ✅ Enable Email provider
- ✅ Enable "Confirm email" → **OFF** (we use Telegram, no email confirmation needed)
- ✅ Enable "Allow new users to sign up" → **ON**

Dashboard → **Authentication → URL Configuration**:
- **Site URL**: `https://YOUR-NETLIFY-SITE.netlify.app`
- **Redirect URLs**: add `https://YOUR-NETLIFY-SITE.netlify.app/**`

---

## 4️⃣ Push to GitHub

In Lovable editor → **+ (Plus menu)** → GitHub → **Connect project** → Create repo.

Or clone & push manually:
```bash
git clone <lovable-repo>
git remote add origin git@github.com:YOUR_USER/braincash.git
git push -u origin main
```

---

## 5️⃣ Netlify Setup

1. https://app.netlify.com → **Add new site → Import from GitHub** → pick repo.
2. **Build settings**:
   - Build command: `bun run build`
   - Publish directory: `dist`
   - Node version: `20`
3. Add **Environment Variables** (Site settings → Environment variables):

### Public (client-side, `VITE_*`)
| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://byxinrlqdsdqkywsoqlu.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_F2VtJI5wylD7Y1hFbaBW9w_bXzpHqtE` |
| `VITE_SUPABASE_PROJECT_ID` | `byxinrlqdsdqkywsoqlu` |

### Server-side (secrets — never expose)
| Key | Value | Where to get |
|---|---|---|
| `SUPABASE_URL` | `https://byxinrlqdsdqkywsoqlu.supabase.co` | — |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_F2VtJI5wylD7Y1hFbaBW9w_bXzpHqtE` | — |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` | Supabase → Settings → API → `service_role` |
| `TELEGRAM_BOT_TOKEN` | `123456:ABC-...` | @BotFather on Telegram |
| `NITRO_PRESET` | `netlify` | hard-coded — tells the build to output Netlify functions |

4. **Deploy site** → wait for build to finish.

---

## 6️⃣ Telegram Bot Configuration

@BotFather → `/mybots` → your bot → **Bot Settings → Menu Button** → set URL to:
```
https://YOUR-NETLIFY-SITE.netlify.app
```

And **Configure Mini App** → set the same URL.

---

## 7️⃣ Make Yourself Admin

In Supabase → SQL Editor:
```sql
-- After your first login (open mini app once), find your user:
SELECT id, telegram_id, username FROM public.profiles ORDER BY created_at DESC LIMIT 5;

-- Then promote (replace UUID):
INSERT INTO public.user_roles (user_id, role)
VALUES ('YOUR-UUID-HERE', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;
```

Or edit `src/lib/telegram-auth.functions.ts` line with `ADMIN_TG_IDS` and replace `5419054691` with your Telegram numeric ID — new signups with that ID auto-become admin.

---

## ⚠️ Important Notes

- **TanStack Start runs on Netlify Functions** (Node 20). `NITRO_PRESET=netlify` is required.
- **Server functions** (`createServerFn`) → automatically deployed as Netlify functions.
- **No edge functions** are used — everything runs in TanStack server functions.
- If the build fails with "Cannot find preset 'cloudflare'", make sure `NITRO_PRESET=netlify` is set.
- The default Lovable preview will stop working after migration — use your Netlify URL.

---

## 🐛 Troubleshooting

| Error | Fix |
|---|---|
| `Unauthorized: No authorization header` | Telegram bot token wrong, or user not signed in |
| `Invalid Telegram signature` | `TELEGRAM_BOT_TOKEN` mismatch |
| `permission denied for table X` | Re-run `supabase-schema.sql` — GRANT statements missing |
| Build fails on Netlify | Confirm `NITRO_PRESET=netlify` env var is set |
| 404 on deep links | `netlify.toml` redirects missing — included in repo |

Done! 🎉
