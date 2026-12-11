# ⚔️ Word Duel (v2.0.0-beta.1)

A fast-paced **real-time multiplayer** word chain game playable on desktop and mobile. Built with a modern TypeScript monorepo: **React 19 + Vite + Material You (Material 3)** on the frontend, and **Fastify 5 + Typed Socket.IO + Zod** with an instant in-memory English dictionary on the backend.

🔗 **Beta Live Demo: [wordduels-beta.vercel.app](https://wordduels-beta.vercel.app)** • **Stable (v1): [wordduels.vercel.app](https://wordduels.vercel.app)**

> [!NOTE]
> You are viewing the **`beta` (`2.0.0-beta.1`)** branch. The original v1 build remains on `main` until v2.0 (including the Material You Android app and global leaderboards) is complete and verified.

---

## 🎮 How to Play

- **Word Chain Basics**: Open with any valid English word (2+ letters, A–Z only). Every subsequent word must start with the **last letter** of the previous word (e.g. `tiger` → `rabbit` → `thorn` → `night`), with no repeated words.
- **Multiplayer**: Create a 5-character room (or share the invite link `?room=XXXXX`) and play turn-by-turn. If a match clock is set (`2m`, `5m`, `10m`, or custom), highest score at time-out wins.
- **Solo Endless**: Practice solo with no match clock to beat your personal best score and longest word chain.
- **Mistake Modes**:
  - **Elimination**: One mistake (wrong starting letter, repeated word, unrecognized word, or turn timeout) ends the match immediately.
  - **Penalty**: Deducts **3 points** (floored at 0) and passes the turn.
- **Match Controls**: Mutual early end game, in-room rematches, and **25-second reconnect protection** if your connection drops briefly or you switch apps on mobile.

---

## 🏅 Scoring

| Word length | Points |
|---|---|
| 2–4 letters | 1 pt |
| 5 letters | 3 pts (`2 + 1 bonus`) |
| 6 letters | 4 pts (`3 + 1 bonus`) |
| 7+ letters | `(length − 3) + 3 bonus` |

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Monorepo | npm workspaces + TypeScript + Biome + Vitest |
| Shared Contracts | `@wordduel/shared` (TypeScript types, Zod schemas, scoring rules) |
| Frontend (`apps/web`) | React 19 + Vite + Tailwind CSS v4 + `@material/material-color-utilities` (Material You) |
| Android (`apps/android`) | Kotlin + Jetpack Compose + Material 3 (`dynamicColorScheme`) + `socket.io-client` |
| Backend (`apps/server`) | Node.js 22+ + Fastify 5 + Typed Socket.IO 4.8 + Zod |
| Dictionary | Bundled in-memory English word set (`an-array-of-english-words`) + LRU-cached async definition lookup (`freedictionaryapi.com` / `dictionaryapi.dev`) |
| Hosting | Frontend on **Vercel** • Backend container on **Dokploy** (`Dockerfile` + `/healthz`) |

---

## 📁 Project Structure

```text
wordduel/
├── Dockerfile                # Multi-stage backend container for Dokploy
├── vercel.json               # Vercel build & SPA rewrite config for apps/web
├── biome.json                # Unified lint + format rules
├── packages/
│   └── shared/               # Shared Socket.IO contracts, Zod schemas, scoring
└── apps/
    ├── server/               # Fastify + Socket.IO server, dictionary, room engine
    ├── web/                  # Material You React + Vite web client
    └── android/              # Material You Kotlin + Jetpack Compose Android app
```

---

## 🚀 Run Locally

```bash
git clone -b beta https://github.com/InzamamulQureshi/wordduel.git
cd wordduel
npm install
npm run dev
```

- Frontend runs at `http://localhost:5173` (proxying `/socket.io`, `/api`, and `/healthz` to `http://localhost:3001`).
- Backend runs at `http://localhost:3001`.

### Useful Scripts

```bash
npm run lint        # Biome lint & format check
npm run typecheck   # TypeScript check across all workspaces
npm run test        # Vitest suite (shared + server integration tests)
npm run build       # Production build for shared, server, and web
```

---

## ☁️ Deployment Environment Variables

### Backend (Dokploy)
- `PORT=3001`
- `CORS_ORIGIN=https://wordduels.vercel.app,http://localhost:5173` (comma-separated allowed origins)

### Frontend (Vercel)
- `VITE_SERVER_URL=https://your-dokploy-backend-domain`

---

## 📜 License

MIT License — © 2026 Inzamamul Qureshi.
