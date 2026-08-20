# Aesthetica Maria

Redesigned website demo for [Aesthetica Maria](https://aestheticamaria.com/) — luxury spa site with online booking and an AI receptionist (Mia).

## Local

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Environment

Copy `.env.example` to `.env` and add:

- `GROQ_API_KEY`
- `GEMINI_API_KEY`

Never commit `.env`.

## Vercel

1. Import this GitHub repo in Vercel.
2. Add the same two environment variables in the Vercel project settings.
3. Deploy. Build command is `npm run build`, output directory is `dist`.
