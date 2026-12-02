# PDF Generator API

A NestJS backend for managing HTML PDF templates and generating PDFs from merge data. It uses Clerk session tokens for user-facing template and API-key operations, per-user API keys for PDF operations, PostgreSQL with Prisma for application data, and Puppeteer to render PDFs.

## Features

- Clerk-authenticated template creation, listing, retrieval, update, and deletion.
- Per-user API key creation and retrieval.
- Handlebars rendering of stored HTML templates using JSON merge data.
- Required merge-field checks, including basic URL checks for required image fields.
- PDF generation, local file storage, generation logs, and authenticated download.
- Swagger UI at `/api`.

## Technology

- Node.js, TypeScript, and NestJS 11
- PostgreSQL 16
- Prisma 7 with the PostgreSQL driver adapter
- Clerk Backend SDK
- Handlebars and Puppeteer

## Requirements

- Node.js compatible with NestJS 11 and Prisma 7 (Node.js 20 or newer recommended)
- pnpm
- Docker and Docker Compose for the included local PostgreSQL service, or another PostgreSQL instance
- Clerk credentials for endpoints that verify Clerk session tokens
- A writable directory for generated PDF files

## Quick start

1. Install dependencies:

   ```bash
   pnpm install --frozen-lockfile
   ```

2. Start the local PostgreSQL service:

   ```bash
   docker compose up -d postgres
   ```

   The Compose service publishes PostgreSQL on `localhost:5433` and creates the `nest_prisma` database with the local-development credentials shown in `docker-compose.yml`.

3. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

   Set the values described under [Configuration](#configuration). In particular, replace the example database URL with a PostgreSQL connection string and set `PDF_STORAGE_DIR` to a writable directory.

4. Generate the Prisma client and apply migrations:

   ```bash
   pnpm exec prisma generate
   pnpm exec prisma migrate deploy
   ```

5. Start the development server:

   ```bash
   pnpm start:dev
   ```

   The API listens on port `3001` by default. Open [http://localhost:3001/api](http://localhost:3001/api) for Swagger UI.

## Configuration

The application loads environment variables from `.env`. Do not commit real credentials or private keys.

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL used by Prisma. For the included Compose service, use `postgresql://postgres:postgres@localhost:5433/nest_prisma?schema=public`. |
| `CLERK_SECRET_KEY` | Yes | Clerk secret key passed to Clerk's token verification. |
| `CLERK_JWT_PUBLIC_KEY` | Yes | Clerk JWT public key used to verify session tokens. PEM line breaks may be represented as `\n`; the application normalizes the value. |
| `FRONTEND_URL` | Recommended | Frontend origin used as a Clerk authorized party and an allowed CORS origin. CORS also allows localhost ports `3000` and `3001` on `localhost` and `127.0.0.1`. |
| `PORT` | No | HTTP listening port. Defaults to `3001`. |
| `PDF_STORAGE_DIR` | Yes for PDF generation | Writable directory where generated PDFs are saved. The application does not provide a default storage directory. |
| `VITE_CLERK_PUBLISHABLE_KEY` | No | Present in the example environment file for frontend use; this backend does not read it. |

Example local values (replace the Clerk placeholders with your own credentials):

```dotenv
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/nest_prisma?schema=public
CLERK_SECRET_KEY=sk_test_replace_me
CLERK_JWT_PUBLIC_KEY=-----BEGIN PUBLIC KEY-----\nreplace_me\n-----END PUBLIC KEY-----
FRONTEND_URL=http://localhost:3000
PORT=3001
PDF_STORAGE_DIR=./storage/pdfs
```

The local database credentials in `docker-compose.yml` are for development only. Use managed secrets and appropriately secured database credentials in deployed environments.

## API overview

All routes are served from the application root; there is no global API prefix. Swagger UI is available at `GET /api`.

### Health and Clerk identity

| Method | Path | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/` | None | Basic liveness response (`Hello World!`). It does not check database or browser health. |
| `GET` | `/me` | Clerk bearer token | Returns the verified Clerk token payload. |

Send Clerk session tokens as:

```http
Authorization: Bearer <clerk-session-token>
```

### Templates

All template routes require a valid Clerk bearer token. Template reads and changes are scoped to the Clerk user ID in the verified token.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/templates` | Create a template. |
| `GET` | `/templates` | List the authenticated user's templates, newest updated first. |
| `GET` | `/templates/:id` | Retrieve one of the authenticated user's templates. |
| `PATCH` | `/templates/:id` | Update a template owned by the authenticated user. |
| `DELETE` | `/templates/:id` | Delete a template owned by the authenticated user. |

Example create request:

```http
POST /templates
Authorization: Bearer <clerk-session-token>
Content-Type: application/json
```

```json
{
  "name": "Invoice",
  "description": "A simple customer invoice",
  "htmlContent": "<html><body><h1>Invoice for {{customerName}}</h1><p>Total: {{total}}</p></body></html>",
  "mergeFields": [
    {
      "name": "customerName",
      "label": "Customer name",
      "type": "string",
      "required": true
    },
    {
      "name": "total",
      "label": "Total",
      "type": "number",
      "required": true
    }
  ],
  "pageSize": "A4",
  "orientation": "portrait",
  "margins": {
    "top": "10mm",
    "right": "10mm",
    "bottom": "10mm",
    "left": "10mm"
  },
  "isPublic": false
}
```

`mergeFields` is optional. Each merge-field definition supports `name`, `label`, `type` (`string`, `number`, or `image`), and `required`, with optional `defaultValue`, `placeholder`, `maxWidth`, and `maxHeight`.

### API keys

| Method | Path | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api-keys/me` | Clerk bearer token | Gets the authenticated user's API key, creating one if needed. |

The response contains the key:

```json
{
  "apiKey": "<generated-api-key>"
}
```

The current implementation maintains one API key per Clerk user and returns the existing key on subsequent requests. Treat the key as a secret.

### PDF operations

PDF routes require an API key. The key can be sent in either `x-api-key`, `api-key`, or as a Bearer value in the `Authorization` header.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/pdf` | List PDF generation log metadata for the API key's user. |
| `POST` | `/pdf/generate` | Render a user's template and return the PDF file. |
| `GET` | `/pdf/:id/download` | Download a previously generated PDF owned by the API key's user. |

Example generation request:

```http
POST /pdf/generate
x-api-key: <generated-api-key>
Content-Type: application/json
```

```json
{
  "templateId": "<template-id>",
  "data": {
    "customerName": "Ada Lovelace",
    "total": 125.5
  }
}
```

The successful response is an `application/pdf` attachment with status `201`. If the generation log is written successfully, the response also includes `X-Pdf-Log-Id`; use that ID with the download route. The generated file is written to `PDF_STORAGE_DIR` before it is streamed to the caller.

Required merge fields must be present in `data` and cannot be `null` or an empty string. Required image fields accept values beginning with `http://`, `https://`, or `data:image/`. Missing or invalid required values result in a `400` response.

API-key requests are checked against the key's `rateLimit` value using the number of PDF logs created in the preceding hour. The default limit is `1000`. The key's usage count and last-used time are also updated when a key is validated.

## PDF and template behavior

- Templates are HTML documents rendered with Handlebars. Use expressions such as `{{customerName}}` for merge values.
- Handlebars HTML escaping is disabled in the current renderer (`noEscape: true`). Only store and render template HTML that your application trusts, and validate/escape user-provided merge data as appropriate for the output context.
- The renderer currently produces A4 PDFs with fixed margins. Although templates and the generation DTO accept page size, orientation, and margin properties, those settings are not currently applied by the PDF rendering method.
- Generated PDF files are stored on the local filesystem. The database stores their paths and metadata; this project does not include object storage, cleanup/retention, or a background job queue.
- The `/pdf` list response exposes selected log fields, including file path, file size, content type, template ID, API-key ID, and creation time.
- PDF log creation is best-effort: if PDF generation succeeds but the database log write fails, the file can still be returned without an `X-Pdf-Log-Id`.

## Database

The Prisma schema is in `prisma/schema.prisma`; migrations are under `prisma/migrations`.

The main models are:

- `Template`: HTML, merge-field definitions, ownership, page settings, and timestamps.
- `TemplateVersion`: versioned template content associated with a template. The schema exists, but no version-management API is currently exposed.
- `ApiKey`: a per-user key, active state, usage count, rate limit, and last-used time.
- `PdfLog`: generated PDF metadata, associated template and API key, input data, and local file path.

Apply checked-in migrations to an existing database with:

```bash
pnpm exec prisma migrate deploy
```

When changing the Prisma schema during development, create a migration with:

```bash
pnpm exec prisma migrate dev --name describe_change
pnpm exec prisma generate
```

## Development commands

```bash
pnpm start:dev       # Watch mode
pnpm start           # Start through the Nest CLI
pnpm build           # Compile to dist/
pnpm start:prod      # Run the compiled application
pnpm test            # Unit tests
pnpm test:e2e        # End-to-end tests
pnpm test:cov        # Unit tests with coverage
pnpm lint            # ESLint (the configured command applies fixes)
pnpm format          # Format TypeScript source and test files
```

## Project layout

```text
src/
  auth/               Clerk token verification and guard
  Templates/          Template CRUD routes, service, and DTOs
  api-keys/           Per-user API key route, service, and guard
  pdf-generator/      PDF endpoints, rendering, storage, and DTO
  prisma/             Prisma client and database module
  app.module.ts       Application module wiring
  main.ts             CORS, Swagger, and HTTP bootstrap
prisma/
  schema.prisma       Database models
  migrations/         SQL migrations
test/                 End-to-end test setup
```

## CORS

The server allows requests without an `Origin` header and requests from the configured `FRONTEND_URL`, plus `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:3001`, and `http://127.0.0.1:3001`. Credentials are enabled. The allowed request headers include `Authorization`, `api-key`, and `x-api-key`; `X-Pdf-Log-Id` is exposed to browser clients.

## Deployment notes

- Configure production Clerk secrets, PostgreSQL, CORS origin, and an absolute writable `PDF_STORAGE_DIR`.
- Ensure the deployed process can launch Puppeteer's Chromium and has sufficient CPU and memory for rendering.
- Persist or back up the PDF storage directory if generated files must remain available across restarts or deployments.
- Restrict access to stored PDFs and database credentials; the service uses local filesystem storage and serves downloads through authenticated routes.
- The current Puppeteer launch configuration includes `--no-sandbox` and `--disable-setuid-sandbox`. Review the runtime isolation requirements before deploying with untrusted templates.
