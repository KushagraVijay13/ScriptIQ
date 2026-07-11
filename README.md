# ?? ScriptIQ — AI-Powered Exam Evaluation Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?style=for-the-badge&logo=google" />
  <img src="https://img.shields.io/badge/MySQL-8.x-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss" />
</p>

> **ScriptIQ** is a full-stack, AI-powered exam answer evaluation platform that automatically grades student answer sheets, generates structured question papers, and delivers rich performance analytics — all powered by **Google Gemini 2.5 Flash**.

---

## ? Features

### ?? AI Evaluation Engine
- Upload answer sheets as **images** (JPG, PNG, WebP) or **text files**
- Gemini Vision directly reads handwritten/typed answer sheets
- Per-question scoring with **correct / partial / incorrect** status
- Topic-wise marks breakdown with individual feedback
- Strengths, weaknesses, and personalised **recommendations**
- Overall grade (A+ ? F) and percentage calculation

### ?? AI Question Paper Generator
- Generate board-standard exam papers in seconds
- Supports **Objective** (MCQ), **Subjective**, and **Mixed** formats
- Custom question breakdown by mark tier (1M / 2M / 3M / 5M)
- 25+ subjects across CSE, Science, Commerce & Humanities
- Print-ready PDF export with official header/footer
- Toggle **Answer Key** overlay and download answer key separately

### ?? Analytics Dashboard
- Historical performance charts powered by **Recharts**
- Track score trends, subject-wise accuracy, and grade distributions
- Saved reports for future reference

### ?? Authentication & Access Control
- Email/password authentication with **bcrypt** hashing
- **Google OAuth** social login via NextAuth.js
- Role-based access: `STUDENT`, `TEACHER`, `ADMIN`, `INSTITUTION`
- Subscription tiers: `FREE`, `PRO`, `PREMIUM`, `INSTITUTION`
- Credit-based usage system

---

## ??? Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript 5.x |
| **Styling** | Tailwind CSS 3 + shadcn/ui (Radix UI) |
| **Animations** | Framer Motion |
| **AI / LLM** | Google Gemini 2.5 Flash (`@google/generative-ai`) |
| **Auth** | NextAuth.js v4 (Email + Google OAuth) |
| **Database** | MySQL 8 (`mysql2`) |
| **State** | Zustand |
| **Charts** | Recharts |
| **File Upload** | React Dropzone + Multer |
| **Validation** | Zod |
| **Icons** | Lucide React |

---

## ?? Getting Started

### Prerequisites

- **Node.js** v18+
- **MySQL** 8.x instance (local or hosted — [PlanetScale](https://planetscale.com), [Railway](https://railway.app))
- **Google Gemini API Key** — [Get one free at Google AI Studio](https://aistudio.google.com)
- *(Optional)* **Google OAuth** credentials from [Google Cloud Console](https://console.cloud.google.com)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/scriptiq.git
cd scriptiq
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env.local
```

Open `.env.local` and configure:

```env
# Database (MySQL)
DATABASE_URL="mysql://user:password@host:3306/scriptiq"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"   # generate: openssl rand -base64 32

# Google OAuth (optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Google Gemini AI
GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-api-key"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Initialize the Database

Run the provided SQL schema against your MySQL instance:

```bash
mysql -u <user> -p <database_name> < schema.sql
```

Or paste the contents of `schema.sql` directly into your MySQL client.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. ??

---

## ??? Project Structure

```
scriptiq/
+-- app/
¦   +-- (auth)/              # Sign-in / Sign-up pages
¦   +-- (dashboard)/         # Protected app pages
¦   ¦   +-- dashboard/       # Main dashboard
¦   ¦   +-- upload/          # Answer sheet upload & evaluation
¦   ¦   +-- evaluation/      # Evaluation results view
¦   ¦   +-- generate-paper/  # AI question paper generator
¦   ¦   +-- analytics/       # Performance analytics
¦   ¦   +-- saved-reports/   # Saved evaluation reports
¦   ¦   +-- settings/        # User settings
¦   +-- (marketing)/         # Public landing & info pages
¦   +-- api/                 # Next.js API routes
¦       +-- auth/            # NextAuth endpoints
¦       +-- evaluate/        # AI evaluation endpoint
¦       +-- generate-paper/  # AI paper generation endpoint
¦       +-- analytics/       # Analytics data endpoint
+-- components/
¦   +-- ui/                  # shadcn/ui component library
¦   +-- auth/                # Auth-specific components
¦   +-- layout/              # Sidebar, navbar, shell
¦   +-- marketing/           # Landing page components
+-- lib/
¦   +-- gemini.ts            # Google Gemini AI integration
¦   +-- db.ts                # MySQL database client
¦   +-- user-store.ts        # User Zustand store
¦   +-- evaluation-store.ts  # Evaluation Zustand store
¦   +-- answer-key-exporter.ts  # Answer key download utility
¦   +-- email-validator.ts   # Email validation helpers
+-- schema.sql               # MySQL DDL schema
+-- .env.example             # Environment variable template
```

---

## ??? Database Schema

| Table | Description |
|-------|-------------|
| `User` | User accounts with role & Google OAuth support |
| `Evaluation` | Answer sheet evaluations with AI-generated results |
| `SubjectMarks` | Per-topic marks breakdown per evaluation |
| `SavedReport` | User-bookmarked evaluation reports |
| `Feedback` | User ratings and comments |
| `Subscription` | Plan tiers and credit tracking |

---

## ?? API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/[...nextauth]` | NextAuth sign-in / sign-up |
| `POST` | `/api/evaluate` | Submit answer sheet for AI grading |
| `POST` | `/api/generate-paper` | Generate AI question paper |
| `GET`  | `/api/analytics` | Fetch user analytics data |

---

## ?? Available Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## ?? Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ? | MySQL connection string |
| `NEXTAUTH_URL` | ? | App base URL for NextAuth |
| `NEXTAUTH_SECRET` | ? | Random secret for session encryption |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ? | Gemini API key |
| `GOOGLE_CLIENT_ID` | ? | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | ? | Google OAuth client secret |
| `NEXT_PUBLIC_APP_URL` | ? | Public app URL (client-side usage) |

---

## ?? How AI Evaluation Works

1. **Upload** — User uploads an answer sheet (image or text) and specifies subject, grade, exam type, and total marks.
2. **Processing** — The file is sent to the `/api/evaluate` endpoint.
   - **Image input**: Passed directly to Gemini Vision (`evaluateFromImage`) for multimodal understanding of handwriting.
   - **Text input**: OCR-extracted text is passed to `evaluateAnswerSheet`.
3. **Evaluation** — Gemini 2.5 Flash analyzes the content with a structured prompt and returns a detailed JSON result with per-question scores, topic marks, strengths, weaknesses, and recommendations.
4. **Storage** — Results are persisted to the `Evaluation` and `SubjectMarks` tables in MySQL.
5. **Display** — The dashboard renders interactive charts, feedback cards, and a downloadable report.

---

## ?? Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Set all environment variables in your Vercel project dashboard.

> **Note**: Ensure your MySQL database is publicly accessible or use a managed service like [PlanetScale](https://planetscale.com) or [Railway](https://railway.app) for serverless-compatible connections.

### Self-hosted

```bash
npm run build
npm run start
```

---

## ?? Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## ?? License

This project is licensed under the **ISC License**.

---

## ?? Author

Built with ?? by the **ScriptIQ** team.

---

<p align="center">
  <i>ScriptIQ — Smarter Grading. Better Learning.</i>
</p>
