# ONE MORE STUDENT – play counter service

Deploy this directory as a separate Vercel project (Root Directory: play-counter, framework preset: Other). Keep the existing GitHub Pages/CNAME setup unchanged.

Connect an Upstash Redis database through the Marketplace. Configure UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN and a strong ADMIN_PASSWORD as server-side production environment variables. Never commit their values.

After the public production service is deployed, set the endpoint constant in assets/play-counter.js to its HTTPS /api/plays URL. Verify two independent play sessions increment the count, repeated request IDs do not, pause/resume does not count, and GET without admin password returns 401.

Only the aggregate total is retained; random per-request deduplication keys expire after 24 hours. The service does not record names, IP addresses, devices, play duration, or other game metrics in Redis. The public event endpoint is intended for basic telemetry and cannot guarantee resistance to fabricated requests.
