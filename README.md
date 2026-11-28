# Electricity Chatbot – Frontend

React + TypeScript + Vite UI for the [electricity chatbot backend](../backend). It ships in two forms:

- **Full-page app** (`npm run build` → `dist/`): a standalone support page.
- **Embeddable widget** (`npm run build:widget` → `dist-widget/widget.js`): a single self-contained script that adds a floating chat button to any website.

Customers either sign in (last name, ZIP, and account number or SSN last 4) to ask about their account, or continue as a new customer to explore plans and rates.

## Development

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5173, proxies /api to http://localhost:3001
```

## Configuration

| Variable | Used by | Purpose |
|---|---|---|
| `VITE_API_URL` | app and widget demo page | Backend base URL. Leave empty in dev to use the proxy. |
| `VITE_BRAND_NAME` | app and widget | Company name shown in the UI. Neutral wording is used when it's empty. |

## Embedding the widget

```html
<script
  src="https://your-host/widget.js"
  data-api-url="https://your-backend.example.com"
  data-brand-name="Acme Energy"
></script>
```

`data-brand-name` is optional and overrides `VITE_BRAND_NAME` for that page. Remember to add the embedding site's origin to the backend's `ALLOWED_ORIGINS`.

## Deploying

`wrangler.jsonc` deploys `dist-widget/` as static assets to Cloudflare Workers:

```bash
VITE_API_URL=https://your-backend.example.com npm run build:widget
npx wrangler deploy
```
