Local Docker development

To build and run the app (frontend + server) via Docker Compose:

```bash
# from repo root
docker-compose up --build
```

- Frontend will be available at http://localhost:5173
- Backend API at http://localhost:4000

Environment
- The compose file sets `VITE_API_BASE` inside the frontend container to `http://server:4000` so the app talks to the server container.

Note: The SQLite DB file `server/siomaicart.db` will be persisted to the host at `./server/siomaicart.db` via a volume mapping.

Run tests (server):

```bash
cd "Follow instructions from file/server"
npm install
npm test
```

CI: a GitHub Actions workflow is included at `.github/workflows/ci.yml` to run server tests and build the frontend.
