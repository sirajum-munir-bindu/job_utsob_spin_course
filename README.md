# Course Discount Spin Wheel Campaign & Admin Dashboard

A complete, production-ready, full-stack promotional web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, **PostgreSQL**, and **ExcelJS**.

This platform provides an engaging student landing page with an interactive circular prize wheel and a secure, session-authenticated administrative dashboard for participant data collection, analytics, and Excel reports.

---

## 🌟 Key Features

### 1. Student Landing Page (Public Interface)
- **High-Converting Hero Section**: Modern typography, vibrant gradients, trust badges, and promotional atmosphere.
- **Two-Step Registration Flow**:
  - Full Name, Email Address, and validated Bangladesh Phone Number (`013-019` prefixes, supports `+880` and hyphens).
  - Client-side & server-side validation using **Zod** and **React Hook Form**.
  - Duplicate prevention: Students cannot participate more than once with the same email or phone number.
  - Smart resume: If a student registered previously but didn't spin, they can smoothly continue to their spin.
- **Interactive Circular Spin Wheel**:
  - 10 distinct segments: **5%, 10%, 15%, 20%, 25%, 30%, 50%, 65%, 70%, 80%**.
  - High-precision SVG canvas rendering with golden metallic rim and animated LED bulbs.
  - Realistic physics deceleration effect with authentic ticking sound (powered by Web Audio API without external audio assets).
  - Prominent center "SPIN NOW" button with pulsing golden glow.
- **Backend-Driven Winning Selection**:
  - Winning discount is **never** determined by the client; the backend securely selects the outcome using weighted probabilities.
  - Concurrency-safe atomic database transaction: Enforces strictly one spin per participant.
  - Wheel lands with precision on the exact winning segment determined by the backend.
- **Winning Result & Claim Modal**:
  - Confetti cannon celebration (`canvas-confetti`).
  - Unique student voucher code generation.
  - Direct 1-click **WhatsApp Claim** integration with pre-filled message.

### 2. Admin Dashboard (Management Interface)
- **Protected Admin Authentication**:
  - Password hashing using **bcryptjs**.
  - Edge-compatible JWT session cookie authentication via **jose**.
  - Next.js Edge Middleware route protection (`/admin/*`).
- **Real-Time Campaign KPI Cards**:
  - Total Participants Registered
  - Total Spins Completed (with pending indicator)
  - Average Discount Percentage Awarded
  - Highest Discount Won (Jackpot)
- **Participant Data Table**:
  - Columns: SL, Student Name, Email, Phone, Discount Won, Registration Date, Spin Date.
  - Real-time search across Name, Email, and Phone number.
  - Filter by specific discount percentage or pending (not spun) status.
  - Sort by newest, oldest, highest discount, or lowest discount.
  - Server-side pagination with selectable page sizes (10, 25, 50).
- **Direct Excel Export (.xlsx)**:
  - Powered by **ExcelJS**.
  - Auto-fitted column widths, styled Navy blue headers, alternating row colors.
  - Exports all matching records based on active filters, not just the current page.

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 14+ (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **Icons** | Lucide React |
| **Database** | PostgreSQL |
| **ORM** | Prisma ORM |
| **Excel Export** | ExcelJS |
| **Form Validation** | Zod + React Hook Form |
| **Authentication** | Jose (Edge JWT) + Bcryptjs |
| **Visual Effects** | Canvas Confetti + Web Audio API |

---

## 🎲 Configurable Discount Probabilities

Configured in `src/config/discounts.ts`:

| Segment | Discount | Probability Weight | Visual Color |
|:---:|:---:|:---:|:---:|
| 1 | **5% OFF** | 25% | Royal Blue (`#2563eb`) |
| 2 | **10% OFF** | 20% | Rich Violet (`#7c3aed`) |
| 3 | **15% OFF** | 15% | Emerald Green (`#059669`) |
| 4 | **20% OFF** | 12% | Amber (`#d97706`) |
| 5 | **25% OFF** | 10% | Crimson Red (`#dc2626`) |
| 6 | **30% OFF** | 7% | Cyan (`#0891b2`) |
| 7 | **50% OFF** | 5% | Purple (`#9333ea`) |
| 8 | **65% OFF** | 3% | Deep Orange (`#ea580c`) |
| 9 | **70% OFF** | 2% | Indigo (`#4f46e5`) |
| 10 | **80% OFF** | 1% | Rose Red (`#e11d48`) |
| **Total** | | **100%** | |

---

## 📁 Project Directory Structure

```
├── docker-compose.yml          # PostgreSQL container for local development
├── prisma/
│   ├── schema.prisma           # Database models (Participant, AdminUser)
│   └── seed.js                 # Admin seed script with hashed password
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/page.tsx # Admin KPI & participants data table
│   │   │   └── login/page.tsx     # Secure admin login page
│   │   ├── api/
│   │   │   ├── admin/
│   │   │   │   ├── export/route.ts       # ExcelJS .xlsx export endpoint
│   │   │   │   ├── login/route.ts        # Admin login & session cookie
│   │   │   │   ├── logout/route.ts       # Admin logout
│   │   │   │   └── participants/route.ts # Search, filter, paginated data
│   │   │   ├── register/route.ts         # Student validation & DB record
│   │   │   └── spin/route.ts             # Weighted random spin & atomic update
│   │   ├── globals.css         # Custom animations & theme styles
│   │   ├── layout.tsx          # Root layout & metadata
│   │   └── page.tsx            # Student landing page flow
│   ├── components/
│   │   ├── CampaignRules.tsx   # 4-step user guide & FAQ terms
│   │   ├── Header.tsx          # Brand logo & navigation
│   │   ├── Hero.tsx            # Promotional banner & trust badges
│   │   ├── RegistrationForm.tsx# Zod-validated student registration card
│   │   ├── ResultModal.tsx     # Winner announcement & voucher modal
│   │   └── SpinWheel.tsx       # Physics-based interactive SVG wheel
│   ├── config/
│   │   └── discounts.ts        # Probabilities & segment angles
│   ├── lib/
│   │   ├── auth.ts             # JWT session & bcrypt password hashing
│   │   ├── confetti.ts         # Canvas confetti burst utility
│   │   ├── prisma.ts           # Global Prisma client singleton
│   │   ├── sound.ts            # Web Audio API ticks & victory chime
│   │   └── validation.ts       # Zod schemas (BD phone, registration, login)
│   └── middleware.ts           # Edge route protection for /admin routes
├── test-verify.js              # 10,000 spin Monte Carlo test & regex validation
├── package.json
└── README.md
```

---

## 🚀 Setup & Local Development Instructions

### Prerequisites
- **Node.js**: v18.17+ or v20+ / v22+
- **npm** or **pnpm**
- **PostgreSQL**: Local service or Docker container

### Step 1: Clone & Install Dependencies
```bash
git clone <repository_url>
cd job_utsob_spin_course
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `.env` contains your PostgreSQL connection string:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/course_spin_wheel?schema=public"
JWT_SECRET="your_custom_long_jwt_secret_key"
ADMIN_SESSION_COOKIE="admin_auth_token"
INITIAL_ADMIN_EMAIL="admin@coursewheel.com"
INITIAL_ADMIN_PASSWORD="AdminSecurePassword2026!"
INITIAL_ADMIN_NAME="Super Administrator"
```

### Step 3: Start PostgreSQL (Optional via Docker)
If you do not have a local PostgreSQL instance running, use Docker Compose:
```bash
docker compose up -d
```

### Step 4: Run Database Migrations & Seed Admin
Generate Prisma client and push the schema to PostgreSQL:
```bash
npm run prisma:generate
npm run prisma:push
```
Seed the initial administrator user:
```bash
npm run prisma:seed
```

### Step 5: Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Admin Dashboard Access

- **URL**: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- **Default Email**: `admin@coursewheel.com`
- **Default Password**: `AdminSecurePassword2026!`

*(You can also click the "Fill Default Admin Credentials" button on the login screen).*

---

## 🧪 Statistical Simulation & Verification

To verify that the weighted probabilities accurately produce the expected distribution over 10,000 spins and that Bangladesh phone validation rules function properly:

```bash
node test-verify.js
```

---

## 🚢 Production Deployment

### Option A: Vercel + Neon / Supabase (Serverless PostgreSQL)
1. Create a free PostgreSQL database on [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
2. Set the `DATABASE_URL` environment variable in your Vercel Project Settings.
3. Set `JWT_SECRET` and `INITIAL_ADMIN_PASSWORD`.
4. Deploy with `vercel` or push to GitHub.
5. In your production terminal, run:
   ```bash
   npx prisma db push
   node prisma/seed.js
   ```

### Option B: Docker Production Build
```bash
# Build production bundle
npm run build

# Start production server
npm start
```
The application is pre-optimized with zero external font dependencies and standalone server compatibility.
