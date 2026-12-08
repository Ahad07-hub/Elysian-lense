# SnapConnect — Premium Photography Marketplace Platform

SnapConnect is a modern, responsive, production-ready B2C photography marketplace connecting clients with independent photographers and videographers across Pakistan and internationally.

Clients can browse verified photographer profiles, view full-resolution albums and cinematic videos, filter by city, specialty, and budget, and submit booking inquiries directly.

---

## 🌟 Key Business Model Principles

- **Discovery & Inquiry Platform**: SnapConnect connects clients with independent photographers. It does not provide photography services itself.
- **Direct Client-Photographer Agreements**: All pricing discussions, package negotiations, dates, deliverables, payments, cancellations, and contracts are handled directly between the client and photographer.
- **Zero Closed-Chat Friction**: No proprietary internal live-chat. Photographers and clients communicate openly via WhatsApp, Phone, or direct Email.
- **No Booking Fees or Surcharges**: Inquiries are 100% free for clients with zero platform transaction deductions or hidden fees.
- **Explicit Disclaimers**: Every booking inquiry requires accepting an explicit legal disclaimer confirming that the submission is an inquiry only and not a confirmed booking.

---

## 🚀 Technology Stack

- **Framework**: Next.js 15 (App Router, React 19, Server Actions)
- **Language**: TypeScript (Strict typing, 100% typechecked)
- **Styling**: Tailwind CSS with warm aesthetic typography (`Newsreader` serif + clean charcoal body)
- **Icons & UI**: `lucide-react`, custom responsive lightbox modal with keyboard navigation
- **Backend & Database**: Supabase (PostgreSQL with Row Level Security, Triggers, Views, Functions)
- **Storage**: Supabase Storage (`avatars` and `portfolio` public buckets with owner write policies)
- **Email Delivery**: Resend with responsive HTML transactional email templates
- **Validation**: Zod schema validation on client & server with honeypot spam protection

---

## 📁 Project Architecture

```
snapconnect/
├── public/                      # Static assets
├── scripts/
│   └── seed-demo.mjs            # Script to seed demo photographers via Supabase API
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/           # Email & password login
│   │   │   ├── register/        # Photographer onboarding flow
│   │   │   └── signup/          # Customer account creation
│   │   ├── [doc]/               # Dynamic legal & informational pages (/terms, /privacy, etc.)
│   │   ├── account/             # Customer inquiry dashboard & profile management
│   │   ├── admin/               # Role-protected Admin panel
│   │   │   ├── content/         # Category and city taxonomy management
│   │   │   ├── reports/         # Spam reports and moderation queue
│   │   │   ├── settings/        # Platform settings and live legal text editor
│   │   │   └── users/           # User suspension & account controls
│   │   ├── auth/callback/       # Supabase OAuth and email verification callback
│   │   ├── dashboard/           # Photographer dashboard
│   │   │   ├── inquiries/       # Inbound client inquiries with status tracking
│   │   │   ├── portfolio/       # Media uploads, albums, reordering & cover selection
│   │   │   └── profile/         # Bio, pricing, public contact toggles, password & delete
│   │   ├── explore/             # Search & filter directory (City, Category, Event, Price, Style)
│   │   ├── inquiry/[code]/      # Public inquiry tracking page with status & withdraw option
│   │   ├── photographer/[slug]/ # SEO-optimized public photographer profile & albums
│   │   │   └── book/            # Inquiry submission form with disclaimer
│   │   ├── globals.css          # Base styles and Tailwind directives
│   │   ├── layout.tsx           # Global header, sticky nav, and legal footer
│   │   ├── loading.tsx          # Skeleton loading states
│   │   ├── error.tsx            # Global error boundary
│   │   ├── not-found.tsx        # Branded custom 404 page
│   │   └── page.tsx             # Homepage (Hero, Search, Featured, Categories, How It Works)
│   ├── components/
│   │   └── gallery.tsx          # Album filter tabs & full-screen lightbox modal
│   └── lib/
│       ├── admin.ts             # Server-side admin role verification
│       ├── email.ts             # Resend email templates & delivery helper
│       ├── legal.ts             # Default legal documents (Pakistan & international compliance)
│       ├── session.ts           # Session helpers and demo mode fallback
│       ├── validation.ts        # Zod schemas, constants, and slugifiers
│       └── supabase/
│           ├── admin.ts         # Service role client
│           ├── mock-client.ts   # Local demo query builder
│           ├── mock-data.ts     # Realistic demo photographers, cities & portfolios
│           └── server.ts        # Server component Supabase client
├── supabase/
│   ├── migrations/
│   │   └── 0001_schema.sql      # Database schema, RLS, storage buckets, triggers & views
│   └── seed.sql                 # Initial categories, cities, site settings & admin query
├── .env.example                 # Environment variable template
└── package.json
```

---

## 🛠️ Getting Started

### 1. Prerequisites
- **Node.js**: v18+ or v20+ (Tested on v22)
- **npm** or **pnpm** or **yarn**

### 2. Installation
```bash
# Clone or navigate to the project directory
cd snapconnect

# Install dependencies
npm install
```

### 3. Local Development Mode (Offline / Instant Demo)
SnapConnect includes a built-in mock database layer so you can run and evaluate all pages, forms, search filters, and dashboards immediately without needing external API credentials:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Connecting Real Supabase & Resend

### 1. Create a Supabase Project
1. Go to [database.new](https://database.new) and create a project.
2. Under **Authentication > Providers > Email**:
   - Enable Email provider.
   - (Recommended) Enable **Confirm email**.
3. Under **Authentication > URL Configuration**:
   - Set **Site URL** to `http://localhost:3000` (or your production domain).
   - Add `http://localhost:3000/**` to **Redirect URLs**.

### 2. Apply Database Schema & Migrations
1. Open the **SQL Editor** in your Supabase dashboard.
2. Run the contents of `supabase/migrations/0001_schema.sql`.
   - Creates `users`, `photographer_profiles`, `portfolio_items`, `booking_inquiries`, `reports`, `site_settings`, `categories`, and `cities`.
   - Sets up Row Level Security (RLS) policies.
   - Configures `avatars` (2MB limit) and `portfolio` (50MB limit) Storage buckets.
   - Creates the `photographer_directory` view to keep private contact information hidden unless opted-in.
3. Run the contents of `supabase/seed.sql` to populate default categories and Pakistani cities.

### 3. Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in your actual API keys from Supabase and Resend:
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Supabase API (Project Settings > API)
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key

# Transactional Email (Resend.com)
RESEND_API_KEY=re_your_api_key
EMAIL_FROM="SnapConnect <no-reply@yourdomain.com>"
ADMIN_NOTIFY_EMAIL=admin@yourdomain.com
```

### 4. Create an Admin Account
1. Sign up on the site at `/signup` with your admin email.
2. In Supabase SQL Editor, run:
```sql
update public.users set role = 'admin' where email = 'your-email@example.com';
```
3. You can now access the full Admin panel at `/admin`.

---

## 🚢 Deploying to Vercel

1. Push your code to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Under **Project Settings > Environment Variables**, add:
   - `NEXT_PUBLIC_SITE_URL` (Set to your live domain, e.g., `https://snapconnect.pk`)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `EMAIL_FROM`
   - `ADMIN_NOTIFY_EMAIL`
4. Deploy! Next.js App Router will automatically build and optimize the application.
5. In Supabase **Authentication > URL Configuration**, update the **Site URL** and add your production domain to **Redirect URLs**.

---

## ⚖️ Legal & Compliance Notice

SnapConnect is configured with legal pages accessible at `/terms`, `/privacy`, `/photographer-agreement`, and `/booking-disclaimer`. The templates address electronic transactions and marketplace intermediary limitations under the Electronic Transactions Ordinance (ETO 2002) of Pakistan.

> **Important**: Platform operators must have all legal texts, terms, and disclaimers reviewed by a licensed attorney in Pakistan prior to commercial launch.
