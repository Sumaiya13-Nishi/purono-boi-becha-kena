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

## Option C: Vercel (free, serverless)

1. Create a free [Turso](https://turso.tech) database and copy its URL and an auth token.
2. Import this repository in Vercel and set `DATABASE_URL`, `DATABASE_AUTH_TOKEN` and `AUTH_SECRET`, then deploy. The `vercel-build` script creates the tables.
3. In the project's Storage tab, create a **public** Blob store, connect it, and redeploy. Photos are then saved there.

The rate limiter is in memory, so limits are not shared between serverless instances. Use Redis or Upstash before real users rely on it. Keep the photos of one listing under about 4 MB in total.

## After you deploy

- Visit `/register` and create your own account (the demo accounts exist only if you ran the seed).
- Add the live link and a screenshot to the top of the README. It matters more for your portfolio than anything else in the repo.
