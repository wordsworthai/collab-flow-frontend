# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A collaborative annotation tool that embeds into Shopify landing pages, allowing stakeholders (designers, developers, marketers, QA agents) to leave pinned comments. Runs either as a browser extension sidepanel or as an embedded iframe widget.

## Commands

```bash
npm start          # Dev server at localhost:9000 with hot reload
npm run build      # Production build
npm run build:dev  # Development build
npm run watch      # Watch mode
```

No linting or test scripts are configured.

## Environment & Build Modes

Three `.env` files control behavior (`.env` → `.env.local` → `.env.production`):

| Variable | Purpose |
|---|---|
| `REACT_APP_API_URL` | Backend base URL |
| `REACT_APP_SIDEPANEL` | `true` = browser extension sidepanel with header; `false` = embedded widget |
| `REACT_MARKETER_FACING` | `true` = external user flow (postMessage auth); `false` = internal PIN auth |

Build targets: `npm run build:sidepanel-true` / `npm run build:sidepanel-false`

## Architecture

The app runs inside a **Shadow DOM** (via `ShadowRoot.ts` singleton) to prevent CSS conflicts with host pages. Styles are loaded as raw strings and injected into the shadow root.

### Entry & Initialization (`src/index.tsx` → `src/App.tsx`)

`App.tsx` handles two distinct authentication flows:
- **Internal users**: PIN extracted from URL query params → `fetchCredentialsApi()` → credentials stored in `useCommonState`
- **Marketer users**: listens for `postMessage` event from parent window → `handleInitializeApp()` → same state

### State Management (Zustand)

Two stores:
- **`useCommonState`** (`src/components/Common/state.ts`): user credentials, page info, task data, role, `credential_id`
- **`useCommentState`** (`src/components/CommentBox/commentState.ts`): comments array, filtered comments, media CRUD operations, filter type

### Comment Positioning (Critical Complexity)

Comments are anchored to **Shopify sections** (not absolute page coordinates). When sections resize, comments reposition. Key logic in:
- `src/utils/commentUtils.ts` — maps section IDs between sandbox IDs and HTML bundle IDs, computes absolute coordinates from relative positions within sections
- `src/components/CommentBox/Comments.tsx` — click handler converts click coordinates to section-relative coordinates before saving

### API Layer (`src/api/`)

All requests use the `REACT_APP_API_URL` base (configured in `src/utils/fetchUtils.ts`):
- `commentApi.ts` — CRUD for `/comments/`
- `taskLandingPageApi.ts` — auth (`/internal-user-credentials/`) and section mapping (`fetchSectionMapping`)
- `uploadDocumentsApi.ts` — media upload to `/documents/upload`
- `types.ts` — all TypeScript interfaces

### Key Data Structures

```typescript
// Comment anchored to a page section
interface Comment {
  x: number; y: number;           // Relative coords within section
  section_id: string;             // Shopify section ID
  section_details?: SectionDetails; // Height/width/position at save time
  view_type: "Desktop" | "Mobile";
  role: "DESIGNER" | "DEVELOPER" | "ADMIN" | "MARKETER" | "QA_AGENT";
  threads: Thread[];
  is_resolved: boolean;
}
```

### Component Responsibilities

- **`BottomToolbar`**: draggable UI toolbar, filter dropdown (7+ filter types: by role, resolved status, device, etc.), mode toggles
- **`Comments.tsx`**: attaches click listeners to the host page, renders all comment boxes, handles text selection for inline comments
- **`CommentsPanel.tsx`**: sidebar accordion view (used in sidepanel mode)
- **`Thread/`**: `TextThread.tsx` renders individual threads; `ThreadInput.tsx` handles reply input
- **`Media/`**: `ImageMedia`, `VideoMedia`, `FileMedia` components + upload/delete logic

### Local Storage

- `wwaiCollabUserId` — persisted user identifier
- `wwaiCollabUserPin` — cached PIN for internal users
