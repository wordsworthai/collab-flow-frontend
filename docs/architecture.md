# Architecture

Collab Flow is a collaborative annotation widget that embeds into Shopify landing pages, allowing multiple stakeholders to leave pinned, threaded comments directly on page elements.

## System Overview

The widget is a React + TypeScript application that runs inside a **Shadow DOM** to isolate its styles from the host page. It attaches to any page containing Shopify section elements, maps them spatially, and allows users to place comments anchored to specific sections. Comments persist via a REST backend and sync across users.

```
┌────────────────────────────────────────────────────────────────────┐
│  Host Page (Shopify storefront)                                    │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Shadow DOM                                                  │  │
│  │                                                              │  │
│  │  ┌──────────┐  ┌──────────┐  ┌────────────────────────────┐ │  │
│  │  │  Header   │  │ Toolbar  │  │      Comments Layer        │ │  │
│  │  │(sidepanel)│  │(floating)│  │  (icons + comment boxes)   │ │  │
│  │  └──────────┘  └──────────┘  └────────────────────────────┘ │  │
│  │                                                              │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  CommentsPanel (sidepanel mode only — fixed right)     │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐            │
│  │ shopify-      │  │ shopify-      │  │ shopify-      │           │
│  │ section-hero  │  │ section-body  │  │ section-foot  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘            │
└────────────────────────────────────────────────────────────────────┘
         │                                          ▲
         │ REST API                                 │ postMessage
         ▼                                          │
┌──────────────────┐                    ┌───────────────────────┐
│  Backend API     │                    │  Parent Frame (if     │
│  (your impl)     │                    │  marketer-facing)     │
└──────────────────┘                    └───────────────────────┘
```

## Deployment Modes

| Mode | Config | Behaviour |
|------|--------|-----------|
| **Browser extension sidepanel** | `REACT_APP_SIDEPANEL=true` | Shows Header bar + CommentsPanel sidebar. Internal PIN auth. |
| **Embedded iframe widget** | `REACT_APP_SIDEPANEL=false`, `REACT_MARKETER_FACING=true` | No header/sidebar. Auth via `postMessage` from parent window. |
| **Internal dev** | `REACT_APP_SIDEPANEL=true`, `REACT_MARKETER_FACING=false` | Full UI with PIN auth against local or staging backend. |

## Key Modules

| Module | Path | Responsibility |
|--------|------|----------------|
| **Entry / Shadow DOM** | `src/index.tsx`, `src/ShadowRoot.ts` | Creates isolated Shadow DOM, injects CSS, mounts React |
| **App** | `src/App.tsx` | Auth orchestration (PIN modal vs. postMessage), initializes main UI |
| **Comment API** | `src/api/commentApi.ts` | CRUD operations against `/comments/` endpoints |
| **Credentials API** | `src/api/taskLandingPageApi.ts` | PIN-based auth, section mapping from DOM |
| **Media API** | `src/api/uploadDocumentsApi.ts` | File upload/delete via `/documents/` endpoints |
| **Common State** | `src/components/Common/state.ts` | Zustand store: user session, credentials, page info |
| **Comment State** | `src/components/CommentBox/commentState.ts` | Zustand store: comments array, filters, media ops |
| **Comments Layer** | `src/components/CommentBox/Comments.tsx` | Click-to-comment, renders comment icons, save/update/delete |
| **CommentBox** | `src/components/CommentBox/CommentBox.tsx` | Individual comment dialog: threads, media, RBAC, resolve |
| **CommentItem** | `src/components/CommentBox/CommentItem.tsx` | Positioned comment icon with resize/mutation observers |
| **Coordinate Utils** | `src/utils/commentUtils.ts` | Section-relative coordinate storage and scaling |
| **Section ID Mapping** | `src/components/BottomToolbar/utils.ts` | Translates between Shopify sandbox and HTML bundle section IDs |

## Key Abstractions

### Section-Relative Coordinate System

Comments are **not** stored as absolute page positions. Instead:

1. **On save**: the click position is converted to coordinates relative to the containing Shopify section (as a fraction of section width/height)
2. **On render**: stored coordinates are scaled to the section's current dimensions and viewport position

This makes comments resilient to responsive resizing, viewport changes, and section reordering.

### Section ID Translation

Shopify uses two ID schemes for the same section:
- **Sandbox IDs**: `shopify-section-template--24122609500477__hero_banner` (includes numeric theme ID)
- **HTML bundle IDs**: `shopify-section-template--hero_banner` (theme ID stripped)

The widget maintains a bidirectional mapping between these so comments stored with one scheme render correctly in the other.

### Shadow DOM Isolation

The entire widget UI lives inside an open Shadow DOM to prevent CSS conflicts with the host Shopify page. All stylesheets are imported as raw strings (via webpack `raw-loader`) and injected into the shadow root as `<style>` elements.

### Role-Based Access Control (RBAC)

Permissions are defined per-role in `CommentBox.tsx`:

| Role | Can resolve any | Can edit own | Can delete own | Can edit others | Can delete others |
|------|:-:|:-:|:-:|:-:|:-:|
| ADMIN | Yes | Yes | Yes | Yes | Yes |
| MARKETER | Yes | Yes | Yes | No | No |
| DESIGNER | No | Yes | Yes | No | No |
| DEVELOPER | No | Yes | Yes | No | No |

### Authentication Flows

**Internal (PIN)**:
```
URL ?wwaiCollabUserPin=1234  →  GET /internal-user-credentials/?url=...&pin=1234
                             →  { id, username, role, collab_page_url }
                             →  useCommonState updated  →  UI initializes
```

**Marketer (postMessage)**:
```
Parent window  →  postMessage({ type: "initializeApp", data: {...} })
               →  Widget extracts credentials + landing page data
               →  useCommonState updated  →  UI initializes
```

## Data Flow

| Phase | Input | Output |
|-------|-------|--------|
| **Auth** | PIN or postMessage | `useCommonState` populated with user, role, credential_id, page_link |
| **Section mapping** | DOM query `[id^="shopify-section"]` | `SectionMapping` (section ID → dimensions/position) |
| **Fetch comments** | `GET /comments/?page_url=...&role=...` | `useCommentState.comments[]` populated |
| **Render comments** | `comments[]` + current section rects | `CommentItem` icons positioned on page |
| **Create comment** | Click on page → `POST /comments/` | Comment added to store, icon appears |
| **Update comment** | Edit/resolve → `PUT /comments/{id}` | Store updated, UI re-renders |
| **Upload media** | File → `POST /documents/upload/` | Media URL added to thread |

## postMessage Protocol

The widget communicates with its parent frame via `window.postMessage`:

| Message | Direction | Purpose |
|---------|-----------|---------|
| `initializeApp` | Parent → Widget | Deliver credentials and page data (marketer flow) |
| `GET_SECTIONS` | Parent → Widget | Request section layout data |
| `SECTIONS_DATA` | Widget → Parent | Return section positions |
| `REFRESH_COMMENTS_PANEL` | Widget → Parent | Notify after comment mutation |
| `SCROLL_TO_COMMENT` | Parent → Widget | Scroll to and highlight a specific comment |

## Backend API

The widget expects 7 REST endpoints from the backend. See [`docs/BACKEND_API_SPEC.md`](./BACKEND_API_SPEC.md) for the full contract including request/response schemas.
