-- Hourly job: Supabase calls the app's /api/cron (YouTube numbers + Drive cleanup).
-- Replace the two placeholders before running: APP_URL and CRON_SECRET.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('dashboard-hourly') where exists (select 1 from cron.job where jobname = 'dashboard-hourly');
select cron.schedule(
  'dashboard-hourly',
  '0 * * * *',
  $$ select net.http_get(
       url := 'APP_URL/api/cron',
       headers := jsonb_build_object('Authorization', 'Bearer CRON_SECRET'),
       timeout_milliseconds := 60000
     ) $$
);
