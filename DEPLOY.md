Docker deployment and quick start

Build image locally:

```bash
docker build -t aek-yayincilik:latest .
```

Run container with persistent `data/` directory mounted:

```bash
docker run -p 3000:3000 -v $(pwd)/data:/app/data --env NODE_ENV=production aek-yayincilik:latest
```

Using docker-compose (recommended for local testing):

```bash
docker-compose up --build
```

Notes:
- The project uses `better-sqlite3` (a native module). The `Dockerfile` installs build tools and `libsqlite3-dev` so the module is compiled during `npm ci`.
- The application will create `data/aek.db` on first run. If you want to preserve existing data, include the `data/` folder when deploying your image or mount it as a volume (as above).
- If you prefer to ship a pre-built SQLite DB, add `data/aek.db` to the project before building the image. The server migrates `data/db.json` into SQLite on first start if `db.json` exists.
- Set `GEMINI_API_KEY` in your host's environment if you want AI features enabled.
