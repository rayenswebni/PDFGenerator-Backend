# PDF Generator API (NestJS) – Usage Guide

## Base URL

- Local: `http://localhost:3001`

## Authentication (Clerk)

This API uses Clerk-issued session JWTs.

### Send the token

For protected endpoints, include:

- `Authorization: Bearer <CLERK_SESSION_TOKEN>`

### How to get the token (frontend)

From your TanStack Start frontend (client side), use Clerk `getToken()` (exact import depends on your Clerk/TanStack setup) and attach it as a Bearer token.

## CORS

Backend CORS is enabled for:

- `FRONTEND_URL` from `.env` (defaults to `http://localhost:3000`)

## Running locally

### Start Postgres (docker)

```bash
docker compose up -d
```

### Run migrations

```bash
pnpm prisma migrate dev
```

### Start API

```bash
pnpm -s start:dev
```

## Common responses

- `401 Unauthorized`
  - Missing or invalid bearer token
- `404 Not Found`
  - Resource not found (or not owned by the authenticated user)

## Endpoints

### Health / basic

#### `GET /`

Returns a basic hello message.

---

### Auth example

#### `GET /me` (protected)

Returns the decoded token payload that the backend attached to `request.user`.

**Headers**

- `Authorization: Bearer <token>`

**Example**

```bash
curl -s http://localhost:3001/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## Templates (protected)

All template endpoints are scoped to the authenticated Clerk user:

- Backend uses `request.user.sub` as `clerkUserId`
- You can only access your own templates

### Template shape (high level)

- `id: string`
- `clerkUserId: string`
- `name: string`
- `description?: string`
- `htmlContent: string`
- `cssContent?: string`
- `mergeFields: json` (usually `[]`)
- `pageSize: string` (default `A4`)
- `orientation: string` (default `portrait`)
- `margins?: json`
- `isPublic: boolean` (default `false`)
- `slug?: string`
- `version: number`
- `createdAt: string`
- `updatedAt: string`

### `GET /templates`

List templates for the current user.

```bash
curl -s http://localhost:3001/templates \
  -H "Authorization: Bearer $TOKEN"
```

### `GET /templates/:id`

Fetch one template (must belong to current user).

```bash
curl -s http://localhost:3001/templates/<TEMPLATE_ID> \
  -H "Authorization: Bearer $TOKEN"
```

### `POST /templates`

Create a template.

**Body (example)**

```json
{
  "name": "Invoice",
  "description": "Default invoice template",
  "htmlContent": "<h1>Invoice {{number}}</h1>",
  "cssContent": "h1 { font-size: 24px; }",
  "mergeFields": [],
  "pageSize": "A4",
  "orientation": "portrait",
  "margins": { "top": 20, "right": 20, "bottom": 20, "left": 20 },
  "isPublic": false,
  "slug": "invoice"
}
```

**curl**

```bash
curl -s -X POST http://localhost:3001/templates \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Invoice",
    "htmlContent":"<h1>Invoice {{number}}</h1>",
    "mergeFields":[]
  }'
```

### `PATCH /templates/:id`

Update a template (must belong to current user).

```bash
curl -s -X PATCH http://localhost:3001/templates/<TEMPLATE_ID> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Invoice v2"
  }'
```

### `DELETE /templates/:id`

Delete a template (must belong to current user).

```bash
curl -s -X DELETE http://localhost:3001/templates/<TEMPLATE_ID> \
  -H "Authorization: Bearer $TOKEN"
```
