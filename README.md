# AI Life Guardian

## Project Overview

AI Life Guardian is a **full‑stack web application** that monitors simulated emergency events, validates a user‑defined PIN, and logs incidents to a SQLite database. It can run **offline** (pure frontend) or **online** (frontend talks to an Express backend). The architecture is deliberately lightweight to run on a typical Windows workstation.

---

## Architecture Diagram

```
+-----------------------------------+
|          Browser / VS Code        |
|  (HTML/CSS/JS in public folder)   |
+-----------------+-----------------+
                  |
                  | fetch() (REST API)
                  v
+-----------------------------------+
|          Node.js Server            |
|  server.js (Express)               |
|  - Handles /api/settings           |
|  - Validates PIN (/api/pin)        |
|  - Stores incidents (/api/incident) |
|  - Serves static files (public/)   |
+-----------------+-----------------+
                  |
                  | SQLite (file: data.db)
                  v
+-----------------------------------+
|          Persistence Layer          |
|  SQLite database for settings,      |
|  PIN, and incident logs.            |
+-----------------------------------+
```

---

## How It Works

1. **Frontend (public/index.html & public/app.js)**
   - Renders the UI, charts, and siren sounds.
   - When the user clicks *Start*, it sends a `POST /api/incident` request to the server to record the event.
   - Settings and PIN are fetched/saved via `GET /api/settings` and `POST /api/settings`.
2. **Backend (server.js)**
   - Exposes a tiny REST API (`/api/*`).
   - Stores data in **SQLite** (`data.db`).
   - Serves static files from the `public/` folder so you can also run the app with `node server.js`.
3. **Offline Mode**
   - If `server.js` is not running, the frontend falls back to the original local‑only logic (no persistence, simulated data only).

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the server (will also serve the frontend)
node server.js

# Open the UI
#   - http://localhost:3000 in a browser, or open public/index.html directly for offline mode.
```

---

## Contributing

Feel free to open issues or pull requests. The project uses **Express**, **SQLite**, and vanilla **HTML/CSS/JS** – no heavy frameworks.

---

## License

MIT License – see `LICENSE` for details.
