# Dashboard

A simple dashboard for book-storytelling videos: each video moves through seven steps
(reference → script → intro → outro → voice → final video → publish), the client approves
with one tap, voice minutes are tracked against 100 per billing month (13th to 12th, India
time), and published links show their numbers (YouTube updates hourly; Instagram and
Facebook are typed in).

No login: anyone with the link can view and change everything.

## Stack

Next.js on Vercel · Postgres on Supabase · files in Google Drive (connected once) ·
YouTube Data API · hourly job via Supabase `pg_cron`.

## Environment variables

| Name | What |
| --- | --- |
| `DATABASE_URL` | Supabase → Connect → **Transaction pooler** URI (port 6543), with your DB password |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth client (Web application) |
| `YOUTUBE_API_KEY` | Google Cloud API key with YouTube Data API v3 enabled |
| `CRON_SECRET` | Any long random string; also put into `db/cron.sql` |

## One-time setup

1. **Database:** run `db/schema.sql` in Supabase's SQL editor.
2. **Google Cloud** (one project):
   - Enable **Google Drive API** and **YouTube Data API v3**.
   - OAuth consent screen: External, add scope `.../auth/drive.file`, then **Publish app**
     (status "In production"). In "Testing" status Google expires the Drive connection every 7 days.
   - Credentials → OAuth client ID → Web application → Authorized redirect URI
     `https://<your-app>.vercel.app/api/google/callback`.
   - Credentials → API key (restrict it to YouTube Data API v3).
3. **Deploy** to Vercel with the variables above.
4. **Hourly job:** fill `APP_URL` and `CRON_SECRET` in `db/cron.sql`, run it in Supabase's SQL editor.
5. Open the app → **Connect Google Drive** (bottom of the home screen). Files go into a
   "Dashboard" folder in that Drive.

## Rules the app follows

- Only the **voice** length counts toward minutes, in the month the video is **published**.
  A new voice upload replaces the old one.
- Approvals (script, voice, final video) never block the next step. Changing the script or
  replacing the voice / final video asks for approval again.
- On publish: script, intro, outro and voice files are deleted from Drive; the final video is
  deleted 3 days later. The script text, links and numbers stay.

## Develop

```bash
npm install
npm run dev        # needs DATABASE_URL in .env.local
npx vitest run     # logic tests
```
