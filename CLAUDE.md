# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Game Market Sentinel** is a serverless web app that uses the Anthropic Claude API (with web search) to provide real-time gaming industry sentiment analysis. It has zero npm dependencies and consists of just 3 source files.

## Local Development

Requires the [Netlify CLI](https://docs.netlify.com/cli/get-started/):

```bash
netlify dev
```

This serves the frontend from `public/` and the serverless function at `/api/scan`.

**Required environment variable:** `ANTHROPIC_API_KEY` — set in Netlify dashboard or in a local `.env` file for development.

## Architecture

```
public/index.html          # Entire frontend: UI, tab logic, rendering
netlify/functions/scan.mjs # Serverless function exposed at GET /api/scan
netlify.toml               # Netlify config (publish dir + functions dir)
```

**Data flow:**
1. User clicks "Scan Now" → frontend calls `GET /api/scan`
2. `scan.mjs` builds a prompt, calls the Anthropic API (`claude-sonnet-4-6`) with the `web_search_20250305` tool enabled
3. Claude performs live web searches and returns structured JSON
4. Frontend parses the response and renders it across 5 tabs

**API response shape:**
```json
{
  "summary": "string",
  "scanDate": "string",
  "techTrends": [{ "name", "status", "desc", "tags" }],
  "hypedGames": [{ "title", "hype", "desc", "platform" }],
  "underratedGenres": [{ "genre", "potential", "desc", "example" }],
  "genreHealth": [{ "genre", "score", "trend", "note" }]
}
```

## Key Details

- **No build step** — files are deployed as-is.
- The function uses native `fetch` (Node 18+) with no SDK; it calls `https://api.anthropic.com/v1/messages` directly.
- All frontend logic (tab switching, rendering, error handling) is plain vanilla JS inside a single `<script>` tag in `index.html`.
- The UI uses a dark theme with neon accents (`#00FFB2`, `#FF3F6B`, `#7B5EFF`).
