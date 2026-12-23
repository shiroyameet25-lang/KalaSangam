# KalaSangam

**Connecting Artisans, Crafts & Markets — Beyond the Fair**

KalaSangam is an AI-assisted digital marketplace designed to help traditional and marginalized artisans reach buyers throughout the year, beyond seasonal fairs and exhibitions.

The platform brings together marketplace discovery, product cataloging, product-image workflows, multilingual product input, bulk purchasing, and buyer–artisan negotiation. Some AI integrations are optional, and the pricing assistant currently uses demo frontend calculations rather than live market data.

## 🎯 Problem

Traditional and marginalized artisans can face:

- Limited access to year-round markets and dependence on seasonal exhibitions
- Difficulty preparing professional product photographs
- Language and digital-literacy barriers
- Time-consuming product cataloging
- Difficulty estimating competitive prices
- Limited access to B2B and bulk buyers outside their local region

## 💡 Solution

KalaSangam combines a digital marketplace with business tools for artisans. Artisans can create product listings using image and voice-based workflows, while buyers can discover crafts by category, material, and region.

The marketplace supports direct and bulk purchasing, with product-level offer and negotiation workflows.

## ✨ Key Features

### For Artisans

- Artisan dashboard, product management, inventory, and stock tracking
- AI Image Studio with image-processing workflows for background and lighting adjustments
- Voice-based catalog input using browser speech recognition where supported
- Optional Gemini-assisted catalog extraction and English/Hindi descriptions, with a local extraction fallback
- Pricing Assistant with demo frontend recommendations; live market-intelligence data is not connected
- Minimum Order Quantity (MOQ) and quantity-based bulk pricing
- Buyer offers and negotiation workflows
- Public artisan business profiles

### For Buyers

- Marketplace search and discovery by category, craft, material, and region
- Product details with artisan information
- Direct purchase, bulk orders, and target-price requests
- Cart, checkout, and order status/history
- Saved products and deal history

### AI-Assisted Workflows

**AI Image Studio**

```text
Product Image → Background / Lighting Processing → Product Presentation
```

The optional Python image service uses BiRefNet and OpenCV. The frontend also has a local image-processing fallback.

**AI Auto-Cataloger**

```text
Voice or Text Input → Speech Recognition (supported browsers) → Structured Product Details
→ Optional Gemini-Assisted English/Hindi Catalog Content
```

When Gemini is unavailable, the cataloger can use its local deterministic extraction flow.

**AI Pricing Assistant**

The current pricing assistant displays demo frontend calculations and market insights. It is not connected to a live market-intelligence API.

## 🏗️ System Architecture

```text
Artisans and Buyers
        │
        ▼
Frontend — React, Vite, Tailwind CSS
        │ REST API
        ▼
Backend — Node.js, Express
   ├── Supabase — PostgreSQL, Authentication, Storage
   ├── Optional Gemini integration — catalog workflows
   └── Optional image services
        ├── Python, FastAPI, BiRefNet, OpenCV
        └── Existing server/ image-processing component

Marketplace: Product Discovery → Purchase / Bulk Order / Negotiation → Orders
```

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend API | Node.js, Express |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Authentication |
| File storage | Supabase Storage |
| AI image service | Python, FastAPI, BiRefNet, OpenCV |
| Speech input | Browser Web Speech API |
| Catalog generation | Optional Gemini API integration |
| API communication | REST |

## 📁 Project Structure

```text
KalaSangam/
├── frontend/       # React + Vite web application
├── backend/        # Node.js + Express REST API
├── ai-service/     # Python + FastAPI image-processing service
├── server/         # Existing image-processing/server component
├── .gitignore
├── README.md
└── .env.example files
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- npm
- Python 3.10 or later (for the AI service)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/shiroyameet25-lang/KalaSangam.git
cd KalaSangam
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

```bash
cd ../backend
npm install
```

### 4. Install AI service dependencies

Create and activate a Python virtual environment, then install the requirements:

```bash
cd ../ai-service
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

Then install dependencies:

```bash
python -m pip install -r requirements.txt
```

### 5. Configure environment variables

Copy the example files and replace placeholders with values appropriate for your environment:

```text
frontend/.env.example → frontend/.env
backend/.env.example  → backend/.env
server/.env.example   → server/.env (if using that component)
```

Only configure variables required by the service you run. The AI service also supports optional environment overrides for its allowed origins and model identifier.

Never commit `.env` files or private credentials. Use only a Supabase anon/publishable key in the frontend; keep private API credentials on the server side.

### 6. Run the backend

In a terminal:

```bash
cd backend
npm run dev
```

The backend defaults to `http://localhost:5000`. Its health endpoint is `http://localhost:5000/api/health`.

### 7. Run the frontend

In another terminal:

```bash
cd frontend
npm run dev
```

The frontend defaults to `http://localhost:5173`.

### 8. Run the AI service

With the Python virtual environment active:

```bash
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8001
```

The AI service defaults to `http://localhost:8001`. If enabled, set the backend's `AI_SERVICE_URL` to the service URL.

The repository also includes an existing `server/` component with its own package and environment template. Use that component only when its image-processing functionality is needed.

## 🔐 Security

- Never commit `.env` files.
- Never expose a Supabase service-role key in the frontend.
- Use only the appropriate public/anon Supabase key on the client side.
- Keep Gemini and other private API credentials on the server side.
- Do not commit database passwords, OAuth secrets, access tokens, private keys, or certificates.
- Keep `.env.example` files limited to placeholders.

## 🌍 Project Impact

KalaSangam is designed to help artisans:

**Create → Catalog → Price → Discover Buyers → Negotiate → Sell**

The project aims to reduce digital and language barriers, improve product visibility, and provide artisans with year-round access to B2C and B2B markets.

## 🔮 Future Scope

- Support for additional Indian regional languages
- Market-data-driven pricing
- Integrated payments and logistics
- Institutional and government procurement
- AI-powered recommendations and personalization
- Wider rural artisan onboarding

## 🏆 Hackathon Context

KalaSangam was developed for the Hack-A-Throne MSU hackathon under the problem statement:

**AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans**

The project focuses on accessible digital workflows, AI-assisted cataloging and product presentation, and marketplace connectivity.

## 👥 Team

**Team:** CraftNova

**Project:** KalaSangam

## 📄 License

This project is currently developed as a hackathon project. Licensing terms will be added when finalized.
