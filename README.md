<div align="center">

<img width="160" src="docs/images/logo.png" alt="Pingora Proxy Manager Logo" />

# Pingora Proxy Manager

**High-Performance • Zero-Downtime • Low-Memory Rust Reverse Proxy**

Built on Cloudflare's [Pingora](https://github.com/cloudflare/pingora), Axum, SQLite, and React 19.

[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![Rust](https://img.shields.io/badge/Backend-Rust_Pingora_0.9-black?style=for-the-badge&logo=rust)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/Frontend-React_19-black?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind](https://img.shields.io/badge/Style-Tailwind_CSS_v4-black?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)

[Overview](#overview) • [Features](#features) • [Screenshots](#screenshots) • [Quick Start](#quick-start-docker) • [Configuration](#configuration) • [Development](#development)

</div>

---

## Overview

**Pingora Proxy Manager (PPM)** is a fast, memory-efficient reverse proxy and TLS management console powered by **Rust** and Cloudflare's **Pingora** framework. It provides zero-downtime route updates backed by SQLite and a React + TypeScript web interface with Light/Dark themes and multi-language support (`EN`, `TH`, `IT`, `KO`).

### Enhancements in this Fork

- **Historical Traffic Analytics:** Multi-range traffic dashboard (`1H`, `12H`, `1D`, `7D`, `1M`, `3M`) with automatic SQLite bucketing (`1m`, `1h`, `4h`, `1d`) and 95-day automatic pruning.
- **Low-Memory Footprint:** `tikv-jemallocator` with 1-second decay, background C-heap trimming, bounded downstream HTTP/1.1 keepalive (`PPM_DOWNSTREAM_KEEPALIVE_SECS`), and downstream read/write timeouts to prevent idle socket/buffer RSS growth.
- **Redesigned Admin Console:** Clean sidebar navigation, Dark/Light mode parity, in-app confirmation dialogs, host quick-copy/open actions, live log search, and self-service password change.
- **Up-to-Date & Audited Dependencies:** Updated Rust backend (`pingora 0.9.1`, `sqlx 0.9.1`, `jsonwebtoken 12`, `tokio 1.54`, `openssl 0.10.82`) and React frontend (`react 19.3`, `vite 8`, `i18next 27`) resolving `cargo audit` and `npm audit` vulnerabilities.

---

## Screenshots

<p align="center">
  <img src="docs/images/dashboard-dark.png" alt="Dashboard (Dark Mode)" width="49%" />
  <img src="docs/images/dashboard-light.png" alt="Dashboard (Light Mode)" width="49%" />
</p>
<p align="center">
  <img src="docs/images/hosts-dark.png" alt="Proxy Hosts Management" width="49%" />
  <img src="docs/images/edit-host-light.png" alt="Host Settings & Routing Modal" width="49%" />
</p>
<p align="center">
  <img src="docs/images/certificates-dark.png" alt="SSL Certificates Management" width="72%" />
</p>

---

## Features

| Feature | Description |
| :--- | :--- |
| **Pingora Engine** | High-throughput HTTP/1.1 & HTTP/2 reverse proxy written in Rust (`pingora 0.9`). |
| **Zero-Downtime Reload** | Lock-free `arc-swap` routing updates without dropping active client connections. |
| **SSL Automation** | Automated Let's Encrypt issuance via **HTTP-01** and **DNS-01 (Wildcard)** (Cloudflare, Route53, DigitalOcean, GCP, Hetzner). |
| **Proxy Hosts & Locations** | Virtual hosts, multi-target random load balancing, path prefix routing, path stripping, custom request/response headers, and redirects. |
| **L4 Streams** | TCP and UDP port forwarding for databases, game servers, and raw socket services. |
| **Access Lists & RBAC** | Per-host IP allow/deny rules, HTTP Basic Auth, plus Admin / Operator / Viewer console roles and Audit Logs. |
| **Traffic Observability** | Real-time counters, 1H–3M traffic & error history charts, Prometheus `/metrics`, and searchable server logs. |

---

## Quick Start (Docker)

### 1. Build from Source

```bash
git clone https://github.com/tyxmn/pingora-proxy-manager.git
cd pingora-proxy-manager
docker build -t pingora-proxy-manager:latest .
```

### 2. Create `docker-compose.yml`

```yaml
services:
  pingora-proxy:
    image: pingora-proxy-manager:latest
    container_name: pingora-proxy-manager
    restart: unless-stopped
    ports:
      - "80:8080"   # HTTP Proxy + ACME HTTP-01
      - "443:443"   # HTTPS Proxy
      - "81:81"     # Admin Web UI
    volumes:
      - ./data:/app/data
      - ./letsencrypt:/etc/letsencrypt
      - ./logs:/app/logs
    environment:
      - JWT_SECRET=replace_with_a_long_random_secret
      - RUST_LOG=warn
      - PPM_WORKERS=4
      - PPM_DOWNSTREAM_KEEPALIVE_SECS=15
      - _RJEM_MALLOC_CONF=dirty_decay_ms:1000,muzzy_decay_ms:1000,background_thread:true
    ulimits:
      nofile:
        soft: 1048576
        hard: 1048576
```

> [!TIP]
> For maximum L4 throughput or running directly on host interfaces, you may use `network_mode: host` instead of port mappings (with HTTP listening on container port `8080`). Keep `./data` and `./letsencrypt` mounted if issuing Let's Encrypt certificates.

### 3. Start & Sign In

```bash
docker compose up -d
```

Open **`http://localhost:81`** and sign in with the default credentials:

- **Username:** `admin`
- **Password:** `changeme`

> [!WARNING]
> Change the default password immediately after your first login using the key icon in the top-right header or under **Users**.

---

## Configuration

### Environment Variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `JWT_SECRET` | Built-in dev fallback | **Required in production.** Secret key for signing Admin JWT sessions. |
| `PPM_WORKERS` | Auto / `ServerConf` default | Number of Pingora worker threads. |
| `PPM_DOWNSTREAM_KEEPALIVE_SECS` | `15` | Caps idle HTTP/1.1 downstream keepalive timeout (`1`–`3600`s) to keep idle RAM low. |
| `PPM_TRUSTED_PROXY_IPS` | Loopback only | Comma-separated IPs/CIDRs trusted for `X-Forwarded-For` / `X-Forwarded-Proto` (e.g. when behind Cloudflare or another reverse proxy). |
| `PPM_BLOCKED_IPS` | Empty | Comma-separated client IPs dropped at connection accept time. |
| `RUST_LOG` | `info` | Logging verbosity (`warn`, `info`, `debug`). |

### Per-Host / Per-Location Upstream Overrides

Optional advanced fields in the UI let you override built-in defaults (`connect: 500ms`, `read: 10000ms`, `write: 5000ms`) and `max_request_body_bytes` per host or location. Location settings override host settings; WebSocket/Upgrade connections automatically keep long-lived upstream streaming open.

---

## Development

Run the backend and frontend independently during local development:

```bash
# Terminal 1 — Rust backend (API on :81, Proxy on :8080)
cd backend
cargo run

# Terminal 2 — React + Vite dev server (proxies /api -> 127.0.0.1:81)
cd frontend
npm ci
npm run dev
```

Run checks before committing:

```bash
# Backend
cd backend && cargo fmt -- --check && cargo clippy --all-targets && cargo test

# Frontend
cd frontend && npm run lint && npm run build
```

---

## Credits & License

Forked from [DDULDDUCK/pingora-proxy-manager](https://github.com/DDULDDUCK/pingora-proxy-manager) and built atop Cloudflare's [Pingora](https://github.com/cloudflare/pingora).
Licensed under the **MIT License** — see [`LICENSE`](LICENSE).
