---
name: supabase-local-failed-fetch-triage
description: Use when the app shows Failed to fetch on Supabase calls.
category: troubleshooting
---

`Failed to fetch` in the browser means no HTTP response arrived. It is not an RLS, password, or session error, so do not start by debugging policies. Check reachability in this order:

1. Node version: `node --version` must be 22 (`.nvmrc`). Node 20 triggers the supabase-js deprecation warning.
2. Hosted target: `curl` `https://<ref>.supabase.co/auth/v1/health`. A 401 without an apikey means the host is reachable; a timeout points at the network.
3. Local stack: `curl http://127.0.0.1:54321/rest/v1/`. Code 000 while the kong container shows Up means the gateway is not answering.
4. Containers: `docker ps -a --filter name=_viralar`. An unhealthy `supabase_db_viralar` is the first suspect. Restart the local stack (`npx supabase stop`, then `npx supabase start`) and repeat step 3. The restart has not been verified yet.
5. Only once the API answers, check which `NEXT_PUBLIC_*` variables the app loaded, without opening the `.env` file itself.
