# Usage

## Installation

```bash
git clone <repo-url>
cd collab_flow_frontend_ts
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | Yes | Base URL for your backend API (see [Backend API Spec](./BACKEND_API_SPEC.md)) |
| `REACT_APP_SIDEPANEL` | Yes | `true` = browser extension mode (header + side panel), `false` = embedded widget |
| `REACT_MARKETER_FACING` | Yes | `false` = PIN auth flow, `true` = postMessage auth from parent window |

## Development

```bash
npm start        # Dev server at http://localhost:9000 with hot reload
npm run watch    # Watch mode (build on file change, no dev server)
```

The dev server loads `index.html` as the host page. Edit it to add Shopify-style section elements (`id="shopify-section-*"`) for testing comment positioning.

## Building

```bash
npm run build        # Production build → dist/
npm run build:dev    # Development build → dist/
```

### Sidepanel variants

```bash
npm run build-sidepanel-true    # Build with REACT_APP_SIDEPANEL=true
npm run build-sidepanel-false   # Build with REACT_APP_SIDEPANEL=false
```

## Embedding the Widget

### Option 1: Internal User (PIN auth)

Add the built script to a page and include the PIN as a query parameter:

```
https://your-page.com/landing?wwaiCollabUserPin=123456&useCollabTool=true
```

The widget activates when `useCollabTool=true` is in the URL. The PIN is validated against `GET /internal-user-credentials/` on your backend.

### Option 2: Marketer-Facing (postMessage auth)

Embed the widget in an iframe and send credentials from the parent window:

```javascript
const iframe = document.getElementById('collab-widget');
iframe.contentWindow.postMessage({
  type: 'initializeApp',
  data: {
    landingPageData: {
      id: 123,
      name: 'Campaign Landing Page',
      sandbox_url: 'https://preview.example.com/landing',
      live_page: { uuid: 'page-uuid', url: 'https://example.com/landing' },
      latest_version: {
        uuid: 'version-uuid',
        preview_url: 'https://preview.example.com/v2/landing',
        created_at: '2024-06-01T00:00:00Z'
      },
      status: 'active',
      status_display: 'Active',
      version_count: 3,
      created_at: '2024-01-01T00:00:00Z'
    },
    credentials: {
      id: 42,
      landing_page_id: 123,
      username: 'Marketing User',
      pin: '1234',
      role: 'MARKETER',
      is_active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-06-01T00:00:00Z'
    },
    role: 'MARKETER',
    viewType: 'Desktop',
    zoom: 1.0
  }
}, '*');
```

## Backend Requirements

The widget requires a backend implementing 7 REST endpoints. See [`BACKEND_API_SPEC.md`](./BACKEND_API_SPEC.md) for the full contract.

**Quick summary:**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/internal-user-credentials/` | GET | PIN-based authentication |
| `/comments/` | GET | Fetch comments for a page |
| `/comments/` | POST | Create a comment |
| `/comments/{id}` | PUT | Update a comment |
| `/comments/{id}` | DELETE | Delete a comment |
| `/documents/upload/` | POST | Upload media attachment |
| `/documents/delete/` | POST | Delete media attachment |

## Roles

The widget supports 5 user roles with different permissions:

| Role | Description | Permissions |
|------|-------------|-------------|
| `ADMIN` | Full access | Resolve any, edit/delete any comment |
| `MARKETER` | External stakeholder | Resolve any, edit/delete own comments |
| `DESIGNER` | Design team | Edit/delete own comments |
| `DEVELOPER` | Dev team | Edit/delete own comments |
| `QA_AGENT` | QA automation | Comments auto-positioned by the system |

## Comment Filtering

The toolbar provides filters for narrowing visible comments:

- **By status**: All / Resolved / Unresolved
- **By role + device**: Designer Desktop, Designer Mobile, Developer Desktop, Developer Mobile
- **Hide all**: Temporarily hide all comment icons

In sidepanel mode, the `CommentsPanel` adds additional filter axes (resolution status, device type, assignee type) with AND logic.

## Media Attachments

Comments support file attachments in threads:

- **Images**: JPEG, PNG, GIF, WebP, SVG, BMP, TIFF, ICO
- **Videos**: MP4, WebM, OGG, MOV, AVI, MKV, FLV, WMV
- **Files**: PDF, DOC/DOCX, XLS/XLSX, PPT/PPTX, plus font files

**Max file size**: 25 MB per upload.

## Local Storage

The widget uses two `localStorage` keys:

| Key | Purpose |
|-----|---------|
| `wwaiCollabUserId` | Persisted anonymous user identifier |
| `wwaiCollabUserPin` | Cached PIN for internal users (avoids re-entry) |
