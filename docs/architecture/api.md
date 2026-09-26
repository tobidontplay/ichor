# API
No first-party server routes. The client posts a brief only when VITE_LEAD_ENDPOINT is set. Analytics posts only when VITE_ANALYTICS_ENDPOINT is set. Both are no-ops otherwise (src/lib/leads.ts, src/lib/analytics.ts).

| Method | Path | Purpose |
|---|---|---|
| POST | VITE_LEAD_ENDPOINT | Brief payload when the env var is set. Not a path in this repo. |
