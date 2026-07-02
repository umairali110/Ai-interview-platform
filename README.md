#  AI Interview Platform

An intelligent mock interview platform that helps you prepare for technical interviews using AI. Get personalized questions based on your resume, answer them, and receive detailed feedback with a learning roadmap.

##  Features

-  **AI-Powered Questions** — Groq LLaMA generates role-specific technical questions
-  **Resume Upload** — Upload PDF/DOCX and get personalized questions based on your experience
-  **Multiple Roles** — Frontend, Backend, Full Stack, DevOps, Data Science, and more
-  **Smart Scoring** — AI evaluates every answer and gives a score out of 100
-  **Strengths & Weaknesses** — Detailed analysis of your performance
-  **Learning Roadmap** — Personalized study plan based on your weak areas
-  **Interview History** — Track all your past interviews and progress
-  **Authentication** — Secure sign in/sign up with Clerk
-  **Responsive UI** — Works on desktop and mobile

##  Tech Stack

### Frontend
- **Next.js 14** — App Router, Server Components
- **TypeScript** — Type safety
- **Tailwind CSS** — Styling
- **Clerk** — Authentication
- **Socket.IO Client** — Real-time communication

### Backend
- **NestJS** — Backend framework
- **PostgreSQL** — Database
- **Prisma** — ORM
- **Groq API** — AI (LLaMA 3.3 70B)
- **Socket.IO** — WebSocket gateway
- **Multer** — File uploads
- **pdf-parse + mammoth** — Resume parsing

##  Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Clerk account (free)
- Groq API key (free)

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/ai-interview-platform.git
cd ai-interview-platform
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/ai_interview
GROQ_API_KEY=gsk_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
FRONTEND_URL=http://localhost:3000
PORT=4000
```

```bash
npx prisma migrate dev --name init
npm run start:dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
```

Fill in `frontend/.env.local`:
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

```bash
npm run dev
```
4. Open in browser
  http://localhost:3000

##  Project Structure
ai-interview-platform/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma        # Database models
│   └── src/
│       ├── ai/                  # Groq AI integration
│       ├── interview/           # Interview logic + WebSocket
│       ├── resume/              # File upload + parsing
│       ├── users/               # User management
│       ├── admin/               # Admin dashboard API
│       └── auth/                # Clerk authentication
│
└── frontend/
└── app/
├── dashboard/           # Start new interview
├── interview/[id]/      # Live interview room
├── interview/[id]/results/  # Score + roadmap
├── history/             # Past interviews
└── components/
└── Navbar.tsx

##  How It Works

1. **Sign up** with your email via Clerk
2. **Upload resume** (PDF/DOCX) on the dashboard
3. **Select role** (Frontend, Backend, etc.) and experience level
4. **Start interview** — AI generates 5 personalized questions
5. **Answer questions** by typing your responses
6. **Get results** — overall score, per-question feedback, strengths, weaknesses
7. **Follow roadmap** — personalized learning plan to improve weak areas
8. **Track progress** — view all past interviews in history

##  API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/sync` | Sync Clerk user to DB |
| POST | `/api/interviews` | Create new interview |
| GET | `/api/interviews/history` | Get user's interviews |
| GET | `/api/interviews/:id` | Get single interview |
| POST | `/api/interviews/:id/start` | Start interview |
| POST | `/api/interviews/:id/answer` | Submit answer |
| POST | `/api/interviews/:id/complete` | Complete + get results |
| POST | `/api/resumes/upload` | Upload resume |
| GET | `/api/admin/stats` | Admin statistics |

##  Contributing

Pull requests are welcome! For major changes, please open an issue first.

##  License

MIT License — feel free to use this project for learning or commercial purposes.

---

Built with using Next.js, NestJS, and Groq AI