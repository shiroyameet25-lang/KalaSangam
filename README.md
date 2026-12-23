# KalaSangam

KalaSangam connects artisans with buyers through a craft marketplace, product cataloging tools, and AI-assisted image and catalog workflows.

## Project components

- `frontend/`: React + Vite web application.
- `backend/`: Node.js + Express API and Supabase-backed data access.
- `ai-service/`: Optional FastAPI image-processing service (BiRefNet and OpenCV).
- `server/`: Optional remove.bg image service.

## Setup

Install dependencies in each Node.js service:

```bash
cd frontend
npm install

cd ../backend
npm install
```

For the optional remove.bg service, also run `npm install` in `server/`.

Create local environment files from the templates and replace placeholders with your own configuration:

- `frontend/.env.example` → `frontend/.env`
- `backend/.env.example` → `backend/.env`
- `server/.env.example` → `server/.env` (optional)

Use only the Supabase anon/publishable key in the frontend. Keep Gemini, remove.bg, and other private credentials on the server side. Never commit `.env` files.

The AI service uses optional environment overrides for allowed origins and its model identifier. Install its Python dependencies with `pip install -r ai-service/requirements.txt`.

## Run locally

Start the backend:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Start the optional AI service in another terminal:

```bash
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8001
```

The frontend defaults to port `5173`, the backend to `5000`, and the AI service to `8001`. Configure the backend's `AI_SERVICE_URL` if the AI service is enabled.
