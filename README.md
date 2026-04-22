# Collab Flow

A collaborative annotation widget that embeds into Shopify landing pages, allowing design, development, and marketing teams to leave pinned, threaded comments directly on page elements — without leaving the page.

> **Status:** Published as a public artifact. This is the frontend widget only; you will need to implement a compatible backend using the API spec below.

---

## How It Works

The widget runs inside a **Shadow DOM** injected into any page containing Shopify section elements (`id="shopify-section-*"`). It maps sections spatially and lets users pin comments to them. Comments are stored in a REST backend and rendered with section-relative coordinates, so they stay correctly positioned as the page layout changes.

Two deployment modes are supported:

- **Internal (sidepanel)** — browser extension or dev tool; users authenticate with a PIN
- **Marketer-facing (iframe widget)** — embedded in a parent frame; credentials delivered via `postMessage`

For a full breakdown of the system, see [`docs/architecture.md`](docs/architecture.md).

---

## Quick Start

```bash
git clone <repo-url>
cd collab_flow_frontend_ts
npm install
cp .env.example .env   # then fill in your backend URL
npm start              # dev server at localhost:9000
```

See [`docs/usage.md`](docs/usage.md) for configuration details, embedding instructions, and build commands.

---

## Backend

The widget expects 7 REST endpoints. You can implement the backend in any language or framework. See [`docs/BACKEND_API_SPEC.md`](docs/BACKEND_API_SPEC.md) for the full API contract including request/response schemas and the `postMessage` initialization protocol.

---

## Documentation

| Doc | Description |
|-----|-------------|
| [`docs/architecture.md`](docs/architecture.md) | System overview, module map, data flows, coordinate system, RBAC |
| [`docs/usage.md`](docs/usage.md) | Installation, configuration, embedding, roles, media support |
| [`docs/BACKEND_API_SPEC.md`](docs/BACKEND_API_SPEC.md) | Full API contract your backend must implement |

---

## Tech Stack

- React 18 + TypeScript
- Zustand (state management)
- Webpack 5 (bundler)
- Shadow DOM (style isolation)

---

## License

MIT
