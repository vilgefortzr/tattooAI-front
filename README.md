# tattooAI frontend

## Requirements

- Node.js (with npm)
- A running backend (default `http://127.0.0.1:8000`)

## Install

```bash
npm install
cp .env.example .env
```

## Environment variables

| Variable | Purpose | Example |
|---|---|---|
| `DEV_BACKEND_URL` | Where the dev server proxies `/api` and `/media`. | `http://127.0.0.1:8000` |
| `DEV_ALLOWED_CLIENTS` | Comma-separated IPs or subnets allowed to open the dev server from other devices (for example, a phone on the same network). Empty: only this machine can reach it. | `192.168.1.0/24` |
| `DEV_ALLOWED_HOSTS` | Extra host names the dev server accepts (tunnels, local domains). | `my-pc.local` |

## Run

```bash
npm run dev
```

The site opens at `http://localhost:5173`.

