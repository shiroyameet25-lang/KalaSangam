# KalaSangam

**Connecting Artisans, Crafts & Markets — Beyond the Fair**

> **AI-Assisted Artisan Commerce Platform**

**🧑‍🎨 Artisan → ✨ Create → 🤖 AI-Assisted Listing → 🛍️ Marketplace → 🤝 Negotiate → 📦 Sell**

## 🌍 The Problem

Traditional and marginalized artisans can face barriers to reaching buyers beyond local markets and seasonal fairs:

- Limited access to year-round markets and regional buyers
- Time-consuming cataloging and product photography
- Language and digital-literacy barriers
- Difficulty assessing prices and reaching bulk buyers

## 💡 Our Solution — KalaSangam

KalaSangam brings a craft marketplace and practical digital tools together for artisan businesses. Artisans can prepare listings using image, voice, or text workflows, while buyers discover products by craft, category, material, and region—and purchase directly or start a bulk offer and negotiation.

> **From a regional-language product idea to a market-ready digital listing — KalaSangam helps artisans create, present, discover, negotiate and sell beyond seasonal fairs.**

```text
VOICE / IMAGE / TEXT
        ↓
AI-ASSISTED PRODUCT READINESS
        ↓
SMART CATALOG
        ↓
MARKETPLACE DISCOVERY
        ↓
B2C / B2B COMMERCE
        ↓
NEGOTIATION / PURCHASE
        ↓
ORDER
```

The goal is to support year-round digital market access—not only sales at seasonal exhibitions.

## ✨ What Makes KalaSangam Different?

| ✨ Capability | 🎯 Value |
|---|---|
| Artisan-First Design | Built around artisan business workflows |
| AI Product Readiness | Helps turn product input into marketplace-ready content |
| Smart Image Studio | Improves product presentation |
| Voice-to-Catalog | Reduces language and digital-literacy barriers |
| Pricing Decision Support | Helps artisans make informed pricing decisions |
| B2C + B2B Marketplace | Supports individual and bulk commerce |
| Regional Discovery | Helps buyers discover crafts by region and category |
| Business Profiles | Gives artisans a professional marketplace identity |

## 🤖 AI-Powered Workflows

### 01 — 🖼️ AI Image Studio

```text
Raw Image → Product Isolation → Background & Lighting → Market-Ready Visual
```

When available, the optional Python service uses BiRefNet for subject segmentation and OpenCV for image processing. A local canvas workflow is available in the frontend when the service is offline. The workflow is intended to improve presentation while retaining visible product detail; artisans should review results before publishing.

### 02 — 🎙️ AI Auto-Cataloger

```text
Voice / Text → Browser Speech Recognition → Structured Product Data
             → Local Extraction / Optional Gemini → English + Hindi Catalog
```

Speech recognition depends on browser support and permissions; text input remains available. Product details can be structured locally or with optional Gemini assistance, with English and Hindi catalog content.

### 03 — 💰 Pricing Assistant

```text
Product + Cost Inputs + Available Catalog Prices → Suggested Pricing Range
```

The assistant uses transparent client-side cost calculations and available KalaSangam catalog listings as a benchmark. It does not use a live ML pricing model or external market-intelligence service, and its suggested range is not a guaranteed market price.

## 🛍️ Marketplace Experience

### For Artisans

- Create and manage product listings
- Track inventory and stock
- Set Minimum Order Quantity (MOQ) and quantity-based bulk prices
- Review buyer offers and negotiate
- Manage orders and a public business profile

### For Buyers

- Discover products by category, craft, material, and region
- Search and filter marketplace listings
- View product and artisan details
- Purchase directly or submit a bulk quote/target-price request
- Use cart and checkout
- Review orders, saved products, and deals

```text
🛒 B2C
Discover → Select → Purchase → Track

🏢 B2B
Discover → Bulk Requirement → Offer → Negotiation → Order
```

## 🔄 End-to-End Platform Flow

```mermaid
flowchart LR
    A[Artisan] --> B[Product image, voice, or text]
    B --> C[Image and catalog workflows]
    C --> D[Product listing]
    D --> E[Marketplace]
    E --> F[Buyer discovery]
    F --> G{Purchase path}
    G --> H[Direct purchase]
    G --> I[Bulk offer and negotiation]
    H --> J[Order]
    I --> J
```

## 🏗️ System Architecture

**KalaSangam connects the user experience, commerce layer, AI workflows and data infrastructure into one platform.**

Frontend → Backend → Supabase → AI Services

```mermaid
flowchart LR
    U[Artisans and buyers] --> FE[React and Vite frontend]
    FE -->|REST| BE[Node.js and Express backend]
    BE --> DB[Supabase PostgreSQL]
    BE --> AUTH[Supabase Authentication]
    BE --> STORE[Supabase Storage]
    BE -. optional catalog generation .-> GEM[Gemini API]
    BE -. optional image processing .-> AI[Python and FastAPI]
    AI --> MODEL[BiRefNet and OpenCV]
```

The repository also contains `server/`, a separate Express image-processing component with a background-removal endpoint. It is distinct from the main backend and optional for the primary frontend/backend workflow.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| ⚛️ Frontend | React, Vite, Tailwind CSS |
| ⚙️ Backend | Node.js, Express |
| 🗄️ Database | Supabase PostgreSQL |
| 🔐 Authentication | Supabase Authentication |
| ☁️ Storage | Supabase Storage |
| 🤖 AI image service | Python, FastAPI, BiRefNet, OpenCV |
| 🎙️ Speech input | Browser Web Speech API |
| Catalog generation | Optional Gemini API integration |
| 💰 Pricing | Client-side cost-plus and catalog-price calculations |
| Communication | REST APIs |

## 📁 Project Structure

```text
KalaSangam/
├── frontend/
├── backend/
├── ai-service/
├── server/
├── .gitignore
└── README.md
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

```bash
cd ../ai-service
python -m venv .venv
```

Activate the virtual environment, then install requirements.

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS or Linux:

```bash
source .venv/bin/activate
```

Install the requirements:

```bash
python -m pip install -r requirements.txt
```

The separate `server/` component can be installed from its directory when needed:

```bash
cd ../server
npm install
```

### 5. Configure environment variables

Copy the relevant example file to `.env` and replace placeholders locally:

```text
frontend/.env.example → frontend/.env
backend/.env.example  → backend/.env
server/.env.example   → server/.env (if using server/)
```

Only configure variables needed by the services you run. The AI service's origin and model settings are optional environment overrides.

### 6. Run the backend

In a terminal:

```bash
cd backend
npm run dev
```

Backend: `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

### 7. Run the frontend

In another terminal:

```bash
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`

### 8. Run the AI service

With the Python virtual environment active:

```bash
cd ai-service
uvicorn main:app --host 0.0.0.0 --port 8001
```

AI service: `http://localhost:8001`. If enabled, set the backend's `AI_SERVICE_URL` to this address.

### Optional image-processing server

The separate `server/` component exposes its own background-removal endpoint. To run it, configure its environment as needed, then use:

```bash
cd server
npm run dev
```

It defaults to port `3001` and is separate from the primary frontend/backend flow.

## 🔐 Security

- 🔐 **Never commit secrets.** Local `.env` files are excluded from Git.
- 🔐 **Never expose Supabase service-role keys** in frontend code.
- 🔐 **Keep private API credentials server-side.** Use only the appropriate public/anon Supabase key on the client.
- 🔐 **Use `.env.example` placeholders** to document configuration safely.
- 🔐 **Protect OAuth and database credentials.** Do not commit passwords, tokens, private keys, or certificates.

## 🌱 Impact

KalaSangam aims to make year-round digital commerce more accessible by reducing listing effort and language barriers, improving product presentation, and helping artisans reach B2C and B2B buyers beyond their local regions.

```text
🧑‍🎨 Artisan
        ↓
📸 Better Product Presentation
        ↓
🌐 Better Discoverability
        ↓
🤝 Wider Buyer Reach
        ↓
🛍️ More Market Opportunities
        ↓
🌱 Sustainable Artisan Commerce
```

The platform is designed to create opportunities for sustainable artisan commerce; it does not guarantee income or sales outcomes.

## 🔮 Future Scope

**🌱 Now**

Core marketplace and artisan workflows.

**🚀 Next**

More regional languages, advanced pricing, and payments/logistics.

**🌍 Future**

Institutional and government procurement, personalization, and wider rural artisan onboarding.

## 🏆 Hack-A-Throne MSU

**Problem Statement #9**

> **AI-Driven Market Linkage and Smart Cataloging Mobile Application for Marginalized Artisans**

KalaSangam addresses this challenge with marketplace discovery, artisan listing tools, and optional AI-assisted catalog and image workflows. Its goal is to connect artisans with buyers beyond seasonal events while supporting both individual and bulk commerce.

**Team:** CraftNova

**Project:** KalaSangam

## 👥 Team

**Team:** CraftNova

**Project:** KalaSangam

## 📄 License

This project is currently developed as a hackathon project. Licensing terms will be added when finalized.
