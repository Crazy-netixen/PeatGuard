# PeatGuard

PeatGuard is a production-grade MVP for AI-powered peatland fire-risk monitoring. It uses the preserved tactical dashboard aesthetic with real authentication, realtime Convex data, Mapbox overlays, NASA FIRMS ingestion, OpenWeather telemetry, Gemini assistance, live video playback, and a FastAPI/XGBoost risk model.

## Install

```bash
npm install
```

Equivalent explicit dependency install:

```bash
npm install next@15 react react-dom typescript tailwindcss postcss autoprefixer tailwindcss-animate @clerk/nextjs convex @google/generative-ai mapbox-gl react-map-gl recharts framer-motion react-player hls.js lucide-react clsx tailwind-merge class-variance-authority @radix-ui/react-slot @radix-ui/react-dialog @radix-ui/react-switch @radix-ui/react-slider
npm install -D @types/node @types/react @types/react-dom eslint eslint-config-next
```

## Environment

Copy `.env.example` to `.env.local` and fill:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CONVEX_URL=
NEXT_PUBLIC_MAPBOX_TOKEN=
NASA_FIRMS_MAP_KEY=
OPENWEATHER_API_KEY=
GEMINI_API_KEY=
ML_SERVICE_URL=http://localhost:8000
```

## Clerk

1. Create a Clerk app.
2. Enable Google OAuth and Email/password.
3. Set sign-in URL to `/sign-in`, sign-up URL to `/sign-up`, and post-auth redirect to `/dashboard`.
4. In Clerk JWT Templates, create a Convex template and copy the issuer domain.

## Convex

```bash
npx convex dev
npx convex env set NASA_FIRMS_MAP_KEY "..."
npx convex env set OPENWEATHER_API_KEY "..."
npx convex env set GEMINI_API_KEY "..."
npx convex env set ML_SERVICE_URL "https://your-ml-service.onrender.com"
npx convex env set CLERK_JWT_ISSUER_DOMAIN "https://your-clerk-issuer"
```

Convex tables:

- `users`: Clerk identity, email, name, last location
- `locations`: live browser geolocation history
- `hotspots`: NASA FIRMS active fire detections
- `weatherData`: OpenWeather region snapshots
- `predictions`: FastAPI model outputs
- `alerts`: realtime high-risk alerts
- `settings`: per-user preferences
- `videoFeeds`: MP4/HLS feed metadata

Scheduled jobs in `convex/crons.ts` refresh FIRMS, weather, and predictions.

## ML Service

```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python train.py
uvicorn main:app --reload --port 8000
```

Endpoint:

```http
POST /predict
{
  "temperature": 34.8,
  "humidity": 39,
  "rainfall": 0,
  "wind_speed": 8.3,
  "NDVI": 0.31,
  "historical_fire_count": 8
}
```

Response:

```json
{ "risk": 0.82, "severity": "HIGH" }
```

## Run Locally

Start the ML service, Convex, and Next app:

```bash
cd ml-service
uvicorn main:app --reload --port 8000
```

```bash
npm run convex:dev
```

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deployment

Frontend:

1. Deploy to Vercel.
2. Add all `NEXT_PUBLIC_*`, Clerk, Convex, Mapbox, and service URL env vars.
3. Run `npm run build`.

Convex:

```bash
npm run convex:deploy
```

ML service on Render or Railway:

1. Root directory: `ml-service`
2. Build command: `pip install -r requirements.txt && python train.py`
3. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Set the deployed URL as `ML_SERVICE_URL` in Convex.
