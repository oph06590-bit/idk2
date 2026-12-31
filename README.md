# LYRIC-RATE v3.0 · Professional API kit

A JavaScript/Node.js starter API for cautious song-content screening and tracking where official age-classification information should be verified.

## Important accuracy rule

LYRIC-RATE does **not** invent an official age rating. The API returns `officialAgeRating.status: "not_verified"` until a real, song-specific source has been checked. A keyword scan is only a rough screening aid, not a BBFC classification or a reliable age recommendation.

The API does not scrape lyrics, fetch copyrighted lyrics, or return lyric text. It only screens text a caller voluntarily supplies. For multilingual songs, use a reliable translation and have a fluent speaker check context and nuance.

## Requirements

- Node.js 20.11 or newer
- npm
- A terminal (macOS/Linux) or PowerShell (Windows)

## Run locally

```bash
npm install
cp .env.example .env
npm run check
npm test
npm run dev
```

On Windows PowerShell, copy the environment file with:

```powershell
Copy-Item .env.example .env
```

The server starts at `http://localhost:3000`.

## API endpoints

| Method | Route | Purpose |
|---|---|---|
| GET | `/` | Service overview |
| GET | `/api/v1` | Endpoint index |
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/sources` | Source directory |
| POST | `/api/v1/analyze` | Screen a song request |

### Example request

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "song": "Take Me to the Beach",
    "artist": "Imagine Dragons",
    "language": "English",
    "includeVideoCheck": true
  }'
```

Optional caller-supplied lyrics can be included in the JSON body as `"lyrics": "..."`. Keep requests within the 30,000-character lyrics limit. The service does not save request bodies.

### Example response shape

```json
{
  "product": "LYRIC-RATE",
  "version": "3.0.0",
  "song": {
    "title": "Take Me to the Beach",
    "artist": "Imagine Dragons"
  },
  "result": {
    "screeningStatus": "not_assessed",
    "contentScreen": {
      "status": "not_provided",
      "findings": []
    },
    "officialAgeRating": {
      "status": "not_verified",
      "value": null
    },
    "musicVideoRating": {
      "status": "not_verified",
      "value": null
    }
  }
}
```

## Use from JavaScript

```js
const response = await fetch("http://localhost:3000/api/v1/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    song: "Take Me to the Beach",
    artist: "Imagine Dragons",
    language: "English"
  })
});

if (!response.ok) throw new Error(`API error: ${response.status}`);
const result = await response.json();
console.log(result);
```

## GitHub setup

1. Create a new repository named `lyric-rate-api`.
2. Keep it **Private** if you are still experimenting or do not want the code public.
3. Unzip this kit and open the extracted folder.
4. In a terminal inside that folder:

```bash
git init
git add .
git commit -m "Build LYRIC-RATE v3.0 API"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/lyric-rate-api.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Never commit `.env`, passwords, tokens, or API keys. GitHub Actions runs syntax checks and tests on pushes and pull requests.

## Project structure

```text
lyric-rate-v3-professional/
├── .github/
│   └── workflows/ci.yml
├── examples/
│   └── analyze-request.json
├── src/
│   ├── services/
│   │   ├── analyzer.js
│   │   └── sourceRegistry.js
│   ├── app.js
│   └── server.js
├── test/
│   └── analyzer.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Production checklist

Before putting this API on the public internet:

- Set `NODE_ENV=production`.
- Set `CORS_ORIGIN` to your exact frontend origin(s), not `*`.
- Put it behind HTTPS.
- Use a hosting provider's secret manager for credentials.
- Review rate limits and request-size limits for your expected traffic.
- Add monitoring, structured logs, and an uptime check.
- Add a real, permitted source integration before displaying any official rating.
- Store source URL, source name, date checked, exact rating wording, and whether it applies to the song, video, or platform.
- Ask a trusted adult or experienced developer to review deployment and account settings.

## API design notes

- Input validation: Zod
- Security headers: Helmet
- Cross-origin control: CORS
- Basic abuse protection: express-rate-limit
- Tests: Node's built-in test runner
- CI: GitHub Actions

## License

MIT. See `LICENSE`.
