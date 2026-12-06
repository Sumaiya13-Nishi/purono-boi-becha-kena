# Deploying Purono Boi Becha-Kena

The app stores two things on disk: the SQLite database and uploaded photos. Pick a host that gives you a **persistent disk**, or move both off-disk (see the last section). Free tiers without a persistent disk will lose your data on every restart.

Always generate a real secret first:

```bash
openssl rand -base64 32
```

## Option A: a VPS with Docker (most control)

Any small Linux VPS works (DigitalOcean, Hetzner, Vultr, etc.). Check current pricing; the smallest tier is enough to start.

1. Create an Ubuntu server and SSH in.
2. Install Docker: `curl -fsSL https://get.docker.com | sh`
3. Get the code onto the server: `git clone https://github.com/Sumaiya13-Nishi/purono-boi-becha-kena.git && cd purono-boi-becha-kena`
4. Start it:
   ```bash
   export AUTH_SECRET="<the secret you generated>"
   docker compose up -d --build
   ```
   The app is now on port 3000. Data lives in the `db-data` and `uploads` Docker volumes and survives restarts and rebuilds.
5. (Optional) load demo data once: `docker compose exec web npm run db:seed`. This wipes existing data, so never run it on a live site.
6. Add HTTPS with a domain. The simplest option is [Caddy](https://caddyserver.com): point your domain's DNS A record at the server, then use this `Caddyfile`:
   ```
   yourdomain.com {
     reverse_proxy localhost:3000
   }
   ```
   Caddy gets and renews the certificate automatically.
7. Update later with: `git pull && docker compose up -d --build`

**Backups:** copy the volumes regularly, for example
`docker run --rm -v purono-boi-becha-kena_db-data:/data -v $PWD:/backup alpine tar czf /backup/db-$(date +%F).tgz /data`
(and the same for `purono-boi-becha-kena_uploads`). The compose project name may differ; check `docker volume ls`.

## Option B: Railway or Render (push to deploy)

Both build from your GitHub repo and can attach a persistent disk or volume (a paid feature on both; check current plans).

1. Push the repo to GitHub.
2. Create a new web service from the repo and choose the **Dockerfile** build.
3. Set environment variables:
   - `AUTH_SECRET`: your generated secret
   - `DATABASE_URL`: `file:/data/books.db`
4. Attach a disk or volume mounted at `/data` (database) and another at `/app/uploads` (photos). If your host allows only one disk, mount it at `/data`, set `DATABASE_URL=file:/data/books.db`, and change `UPLOAD_DIR` in `src/lib/storage.ts` to `/data/uploads`.
5. Set the port to 3000 if the platform asks, deploy, and open the generated URL.
6. Add your custom domain in the service settings; HTTPS is automatic.

## Option C: Vercel (free, serverless) needs two code changes

Vercel has no persistent disk, so:

1. **Database:** create a free [Turso](https://turso.tech) database, then set `DATABASE_URL=libsql://<db>.turso.io` and `DATABASE_AUTH_TOKEN`. Create the tables once from your computer with those variables set: `npx drizzle-kit push`.
2. **Photos:** replace `saveImages` and `deleteImage` in `src/lib/storage.ts` with uploads to Cloudinary, Supabase Storage or S3 that return public URLs. Nothing else in the app changes, because listings only store the URLs.
3. Also move the in-memory rate limiter (`src/lib/rate-limit.ts`) to Redis/Upstash, since serverless instances don't share memory.

## After you deploy

- Visit `/register` and create your own account (the demo accounts exist only if you ran the seed).
- Add the live link and a screenshot to the top of the README. It matters more for your portfolio than anything else in the repo.
