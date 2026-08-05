# 🎓 ByteClass

> Turn long YouTube courses into bite-sized, interactive micro-lessons with AI-powered quizzes.

## 🚀 Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript 5.x
- **Styling:** Tailwind CSS + shadcn/ui
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js v5 (Auth.js)
- **AI:** OpenAI GPT-4o-mini
- **Testing:** Vitest + Playwright
- **Deployment:** Vercel

## 📋 Prerequisites

- Node.js >= 20.0.0
- PostgreSQL database (local or cloud)
- OpenAI API key

## 🛠️ Setup

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/byteclass.git
cd byteclass
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env.local
# Edit .env.local with your values
```

### 3. Database Setup

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 🧪 Testing

```bash
npm run test:unit
npm run test:e2e
npm run type-check
npm run lint
npm audit
```

## 🏗️ Project Structure

```
byteclass/
├── src/
│   ├── app/           # Next.js App Router pages & API routes
│   ├── components/    # React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Core utilities
│   ├── types/         # TypeScript types
│   └── utils/         # Helpers & validators
├── prisma/            # Database schema
├── tests/             # Unit & E2E tests
└── .github/           # CI/CD workflows
```

## 🔒 Security

- All user inputs validated with **Zod**
- All API routes protected with **rate limiting**
- Authentication enforced **server-side**
- Pre-commit hooks run **lint + type-check + tests + audit**

## 📄 License

MIT
