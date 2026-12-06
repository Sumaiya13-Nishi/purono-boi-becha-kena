# Simple single-stage image. Keeps dev dependencies so `drizzle-kit push`
# can create/upgrade the database schema on start.
FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV DATABASE_URL=file:/data/books.db
EXPOSE 3000

# /data holds the SQLite file; /app/uploads holds seller photos. Mount volumes on both.
CMD ["sh", "-c", "npx drizzle-kit push --force && npx next start -p 3000"]
