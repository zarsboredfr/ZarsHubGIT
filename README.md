# ZarsHub

This project now includes a secure Node.js server so links are managed by the server only.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set a strong `ADMIN_API_KEY`:
   ```bash
   copy .env.example .env
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open the site:
   - http://localhost:3000

## Secure link management

- Links are served from `/api/links`.
- New links can only be created with `POST /api/links`.
- The POST endpoint requires the header:
  ```http
  Authorization: Bearer <ADMIN_API_KEY>
  ```

## Example request

```bash
curl -X POST http://localhost:3000/api/links \
  -H "Authorization: Bearer your-secret-key" \
  -H "Content-Type: application/json" \
  -d '{"label":"GitHub","url":"https://github.com","desc":"Code host"}'
```
