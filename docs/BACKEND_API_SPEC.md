# Backend API Specification

This document describes the API contract that the Collab Flow frontend expects from its backend. Any backend implementation must provide these endpoints to work with the widget.

**Base URL:** configured via `REACT_APP_API_URL` environment variable (e.g. `http://localhost:5001/api/collab-flow`)

---

## Authentication Model

The widget supports two authentication flows depending on the `REACT_MARKETER_FACING` flag:

### Internal User Flow (PIN-based)
A PIN is extracted from the page URL query string and sent to the credentials endpoint. The backend validates it against the page URL and returns a credential object that identifies the user, their role, and the canonical page URL to use for comment scoping.

### Marketer-Facing Flow (postMessage)
The parent window (an iframe host) sends an `initializeApp` postMessage containing pre-fetched credential and landing page data. No credential API call is made — the frontend consumes the message directly.

---

## Endpoints

### 1. GET `/internal-user-credentials/`

Validates a PIN against a page URL and returns the internal user's credentials.

**Query Parameters**

| Parameter | Type | Description |
|---|---|---|
| `url` | string | Standardized page URL (no `www`, no trailing slash, no protocol) |
| `pin` | string | User's PIN |

**Response `200 OK`**

```json
{
  "id": "credential-uuid",
  "username": "Jane Designer",
  "role": "DESIGNER",
  "collab_page_url": "https://example.myshopify.com/pages/landing"
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | Credential ID — included on every comment written by this user |
| `username` | string | Display name shown in comment threads |
| `role` | string | One of `DESIGNER`, `DEVELOPER`, `ADMIN`, `MARKETER`, `QA_AGENT` |
| `collab_page_url` | string | Canonical page URL used as the scope key for all comment queries |

**Response `401` / non-200** — frontend shows authentication error.

---

### 2. POST `/comments/`

Creates a new comment anchored to a section of the page.

**Request Body**

```json
{
  "id": "uuid",
  "x": 0.42,
  "y": 0.18,
  "section_id": "shopify-section-template--hero",
  "section_details": {
    "section_height": 620,
    "section_width": 1440,
    "x": 0,
    "y": 80
  },
  "view_details": {
    "viewHeight": 900,
    "viewWidth": 1440
  },
  "device_type": "Desktop",
  "view_type": "Desktop",
  "page_link": "https://example.myshopify.com/pages/landing",
  "credential_id": "credential-uuid",
  "user_id": "local-storage-user-id",
  "role": "DESIGNER",
  "marketer_initiated": false,
  "is_resolved": false,
  "threads": [],
  "assignee_type": "DESIGNER"
}
```

| Field | Type | Description |
|---|---|---|
| `x`, `y` | float | Position as a fraction (0–1) of `section_width` / `section_height` |
| `section_id` | string | ID of the Shopify section element the comment is anchored to |
| `section_details` | object | Dimensions and viewport position of the section at save time |
| `view_details` | object | Viewport dimensions at save time |
| `page_link` | string | Canonical page URL (from credential response) |
| `credential_id` | string | From the credentials endpoint |
| `user_id` | string | From `localStorage.getItem("wwaiCollabUserId")` |
| `role` | string | Author's role |
| `marketer_initiated` | boolean | `true` when created by a `MARKETER` role user |
| `device_type` | string | `"Desktop"` or `"Mobile"` |
| `assignee_type` | string | `"DESIGNER"`, `"DEVELOPER"`, or `"ADMIN"` |

**Response `200 OK`** — returns the saved Comment object (same shape as request, with server-assigned fields like `created_at`).

---

### 3. GET `/comments/`

Fetches all comments for a given page URL, filtered by role and optionally device type.

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `page_url` | string | yes | URL-encoded canonical page URL |
| `role` | string | yes | Requesting user's role — backends may use this to filter visibility |
| `device_type` | string | no | `"Desktop"` or `"Mobile"` — omit to return all |

**Response `200 OK`**

```json
[
  {
    "id": "uuid",
    "x": 0.42,
    "y": 0.18,
    "section_id": "shopify-section-template--hero",
    "section_details": { ... },
    "device_type": "Desktop",
    "view_type": "Desktop",
    "page_link": "https://example.myshopify.com/pages/landing",
    "credential_id": "credential-uuid",
    "user_id": "local-storage-user-id",
    "role": "DESIGNER",
    "is_resolved": false,
    "is_marketer_accessible": false,
    "is_published": false,
    "threads": [
      {
        "id": "thread-uuid",
        "comment": "The CTA button colour needs to match brand guidelines.",
        "timestamp": 1718000000000,
        "role": "DESIGNER",
        "marketer_initiated": false,
        "reviewed": false,
        "user": {
          "name": "Jane Designer",
          "email": "jane@example.com"
        },
        "media": [
          {
            "id": "media-uuid",
            "commentId": "uuid",
            "type": "image",
            "url": "https://storage.example.com/uploads/screenshot.png",
            "name": "screenshot.png"
          }
        ]
      }
    ]
  }
]
```

---

### 4. PUT `/comments/{comment_id}`

Updates an existing comment (resolve/unresolve, add thread, edit thread, etc.).

**Path Parameter:** `comment_id` — the comment UUID.

**Request Body** — full Comment object with modifications:

```json
{
  "id": "uuid",
  "is_resolved": true,
  "threads": [ ... ],
  "updated_at": "2024-06-10T12:00:00.000Z",
  ...
}
```

The frontend always sends the complete comment object. `updated_at` is set client-side to `new Date().toISOString()`.

**Response `200 OK`** — returns the updated Comment object.

---

### 5. DELETE `/comments/{comment_id}`

Deletes a comment and all its threads.

**Path Parameter:** `comment_id` — the comment UUID.

**Response `200 OK`** — no body expected. The frontend removes the comment from local state by ID.

---

### 6. POST `/documents/upload/`

Uploads a media file (image, video, or document) attached to a comment thread.

**Request** — `multipart/form-data`

| Field | Type | Description |
|---|---|---|
| `file` | File | The media file to upload |

**Response `200 OK`**

```json
{
  "id": "media-uuid",
  "url": "https://storage.example.com/uploads/filename.png",
  "type": "image",
  "name": "filename.png"
}
```

The returned `url` is stored in the thread's `media` array and used to render the attachment.

---

### 7. POST `/documents/delete/`

Deletes a previously uploaded media file.

**Request Body**

```json
{
  "media_url": "https://storage.example.com/uploads/filename.png"
}
```

**Response `200 OK`** — any body (response is not used by the frontend).

---

## Data Types Reference

### Role
```
"DESIGNER" | "DEVELOPER" | "ADMIN" | "MARKETER" | "QA_AGENT"
```

Role controls:
- Which comments are visible to the user (backend may filter by role)
- Which filters appear in the toolbar
- Whether `marketer_initiated` is set to `true` on new comments

### AssigneeType
```
"DESIGNER" | "DEVELOPER" | "ADMIN"
```

Stored on each comment to indicate which team is responsible for addressing it.

### MediaType
```
"image" | "file" | "video"
```

### postMessage — Marketer-Facing Initialization

When `REACT_MARKETER_FACING=true`, the widget does not call `/internal-user-credentials/`. Instead it listens for a `message` event from the parent window with this shape:

```json
{
  "type": "initializeApp",
  "data": {
    "landingPageData": {
      "id": 123,
      "name": "Summer Campaign",
      "sandbox_url": "https://preview.example.com/landing",
      "live_page": {
        "uuid": "page-uuid",
        "url": "https://example.com/landing"
      },
      "latest_version": {
        "uuid": "version-uuid",
        "preview_url": "https://preview.example.com/v2/landing",
        "created_at": "2024-06-01T00:00:00Z"
      },
      "status": "active",
      "status_display": "Active",
      "version_count": 3,
      "created_at": "2024-01-01T00:00:00Z"
    },
    "credentials": {
      "id": 42,
      "landing_page_id": 123,
      "username": "Marketing User",
      "pin": "1234",
      "role": "MARKETER",
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-06-01T00:00:00Z"
    },
    "role": "MARKETER",
    "viewType": "Desktop",
    "zoom": 1.0
  }
}
```
