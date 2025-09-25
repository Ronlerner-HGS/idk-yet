# ezlearn — local dev server for Pretty PDF Notes

This small project hosts the `index.html` dashboard and provides a secure server-side proxy to OpenRouter so you don't expose your API key from the browser and can avoid CORS limits.

Features added
- Static front-end (your `index.html`) served from the project root.
- POST /api/chat -> proxies chat completion requests to OpenRouter.
- POST /api/transcribe -> uploads audio/files to OpenRouter transcription endpoint.
- GET /api/youtube?url=... -> fetches YouTube transcript via `youtube-transcript` library.

Quick start

1. Copy `.env.example` to `.env` and set `OPENROUTER_API_KEY`.

2. Install and run:

```bash
cd /Users/ronal/coding/ezlearn
npm install
npm run start
```

3. Open http://localhost:3000 in your browser.

Context & docs
- This implementation follows the OpenRouter Quickstart patterns (see Context7 doc: `/llmstxt/openrouter_ai-docs-llms-full.txt`). The server forwards model/chat payloads directly to OpenRouter's chat completions endpoint.

Notes & next steps
- For production, secure the server with rate-limits and authentication, and avoid storing secrets in plaintext on the host.
- If you prefer serverless functions, the proxy endpoints are small and easy to port to Vercel/Netlify/AWS Lambda.
