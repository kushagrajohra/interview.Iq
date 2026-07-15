<div align="center">

# 🎙️ PrepMind.AI

### AI-Powered Mock Interview Platform

Reads your resume, generates role-specific interview questions, evaluates your answers in real time, and produces a detailed performance report — complete with scores, confidence, communication, and correctness metrics.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Frontend-4f46e5?style=for-the-badge)](https://prepmind-client.onrender.com/)
[![Backend API](https://img.shields.io/badge/Backend-API-10b981?style=for-the-badge)](https://interview-iq-dygw.onrender.com)

![React](https://img.shields.io/badge/React-19.2.6-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.2.1-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/status-active-brightgreen)

</div>

---

## 📑 Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Solution — How It Works](#2-solution--how-it-works)
3. [Tech Stack](#3-tech-stack)
4. [System Architecture](#4-system-architecture)
5. [Project Structure](#5-project-structure)
6. [Database — Models](#6-database--models)
7. [Credit & Scoring System](#7-credit--scoring-system--complete-math)
8. [Backend — API Reference](#8-backend--api-reference)
9. [Backend — Code Walkthrough](#9-backend--code-walkthrough)
10. [Frontend — Pages & Components](#10-frontend--pages--components)
11. [AI — Prompt Engineering](#11-ai--prompt-engineering-openrouter)
12. [Payments — Razorpay Flow](#12-payments--razorpay-flow)
13. [Local Setup](#13-local-setup)
14. [Deployment Guide](#14-deployment-guide)
15. [Environment Variables](#15-environment-variables)
16. [Known Bugs & Limitations](#16-known-bugs--limitations)
17. [Future Scope](#17-future-scope)
18. [Interview Q&A — Complete Guide](#18-interview-qa--complete-guide)

---

## 1. Problem Statement

Most candidates preparing for interviews rely on generic question banks that have no connection to their actual resume, role, or experience level. Mock interview practice is either:

- **Too generic** — same 20 questions for everyone, regardless of role or seniority.
- **Too passive** — no feedback beyond "here's the answer," no scoring, no way to track improvement.
- **Not resume-aware** — questions never reference your actual projects, skills, or work history.

### The Gap

| Tool | What it does | What it misses |
|---|---|---|
| YouTube "Top 50 Questions" | Generic question list | No personalization, no evaluation |
| ChatGPT (manual copy-paste) | One-off Q&A | No structured flow, no timer, no report, no history |
| Paid mock interview platforms | Human interviewer | Expensive, needs scheduling, not on-demand |
| **PrepMind.AI** | Resume-aware AI questions + timed answers + AI scoring + PDF report + history | — |

---

## 2. Solution — How It Works

PrepMind.AI operates across **3 layers**:

### 🧠 Layer 1 — Resume Intelligence
- User uploads their resume (PDF) via a secure upload.
- Backend extracts raw text from the PDF using `pdfjs-dist`.
- Extracted text is sent to an AI model (via OpenRouter) which returns structured JSON: `role`, `experience`, `projects`, `skills`.

### 🎯 Layer 2 — AI-Driven Interview Engine
- User selects interview mode — **HR** or **Technical** — along with role and experience level.
- AI generates exactly **5 questions** per interview, with a fixed difficulty curve: `easy → easy → medium → medium → hard`, each with its own time limit (`60s, 60s, 90s, 90s, 120s`).
- Each answer is submitted and instantly evaluated by AI on **Confidence**, **Communication**, and **Correctness** (0–10 each), with a final score and short human-style feedback.

### 📊 Layer 3 — Reports, History & Credits
- On finishing, a full report is generated — final score, per-question breakdown, and feedback.
- Reports can be exported as a downloadable PDF (`jsPDF` + `AutoTable`).
- Every past interview is saved and viewable from an **Interview History** page.
- Each interview costs **50 credits**; new users start with **100 free credits**. More credits can be purchased via Razorpay.

---

## 3. Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.6 | UI framework |
| React Router DOM | 7.17.0 | Client-side routing (SPA) |
| Redux Toolkit | 2.12.0 | Global state (auth/user data) |
| Tailwind CSS | 4.3.0 | Utility-first styling |
| Recharts | 3.8.1 | Score/trend charts on report page |
| Firebase Auth | 12.14.0 | Google Sign-In |
| Axios | 1.17.0 | HTTP client for API calls |
| jsPDF + jsPDF-AutoTable | 4.2.1 / 5.0.8 | PDF report export |
| Motion (Framer Motion) | 12.40.0 | Animations |
| React Icons | 5.6.0 | Icon library |
| React Circular Progressbar | 2.2.0 | Score gauges |
| Vite | 8.0.12 | Build tool + dev server |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | JavaScript runtime |
| Express | 5.2.1 | Web framework + routing |
| Mongoose | 9.6.3 | MongoDB ODM — schema + queries |
| JWT (jsonwebtoken) | 9.0.3 | Auth tokens, stored in HTTP-only cookies |
| Multer | 2.1.1 | Resume (PDF) file uploads |
| pdfjs-dist | 6.0.227 | PDF → text extraction |
| Axios | 1.17.0 | OpenRouter + Razorpay REST calls |
| Razorpay | 2.9.6 | Payment gateway SDK |
| cookie-parser | 1.4.7 | Cookie parsing middleware |
| CORS | 2.8.6 | Cross-origin request handling |
| dotenv | 17.4.2 | Environment variable loading |
| nodemon | 3.1.14 | Dev server auto-restart |
| ES Modules | — | `"type": "module"` — import/export syntax |

### External Services

| Service | Purpose | Notes |
|---|---|---|
| OpenRouter (`openai/gpt-4o-mini`) | Resume parsing, question generation, answer evaluation | Single gateway to AI models — no per-model SDK needed |
| Firebase Auth | Google Sign-In on the frontend | Free tier |
| Razorpay | Order creation + signature-verified payments | Test/Live keys |
| MongoDB Atlas | Cloud database hosting | Free M0 tier works |
| Render | Frontend + Backend deployment | Free tier sleeps after inactivity |

---

## 4. System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                  FRONTEND (React + Vite)                      │
│                Render — Static/Web Service                    │
│                                                                │
│  Pages:                                                       │
│  / (Home) → /auth (Auth) → /interview (InterviewPage)         │
│  /history (InterviewHistory) → /report/:id (InterviewReport)  │
│  /pricing (Pricing)                                           │
│                                                                │
│  Key Components:                                              │
│  Navbar · Footer · AuthModel · Timer                          │
│  Step1SetUp · Step2Interview · Step3Report                    │
│                                                                │
│  Data Flow:                                                   │
│  useEffect → axios (withCredentials) → ServerUrl → Backend    │
│  Redux (userSlice) → global auth/user state                   │
└──────────────────────┬───────────────────────────────────────┘
                        │ HTTPS — axios + cookies
                        ↓
┌──────────────────────────────────────────────────────────────┐
│               BACKEND (Node.js + Express 5)                   │
│               Render — Web Service                            │
│                                                                │
│  index.js → connectDB() → app.listen(PORT)                    │
│  app.js → middleware (cookieParser, cors, json, urlencoded)   │
│         → app.use('/api/auth', ...)                           │
│         → app.use('/api/user', ...)                           │
│         → app.use('/api/interview', ...)                      │
│         → app.use('/api/payment', ...)                        │
│                                                                │
│  Routes:                                                       │
│  POST /api/auth/google            → googleAuth                │
│  GET  /api/auth/logout            → logout                    │
│  GET  /api/user/current-user      → getCurrentUser             │
│  POST /api/interview/resume       → analyzeResume (Multer)     │
│  POST /api/interview/generate-questions → generateQuestion     │
│  POST /api/interview/submit-answer      → submitAnswer         │
│  POST /api/interview/finish             → finishInterview      │
│  GET  /api/interview/get-interview      → getMyInterviews      │
│  GET  /api/interview/report/:id         → getInterviewReport   │
│  POST /api/payment/order          → createOrder                │
│  POST /api/payment/verify         → verifyPayment              │
│                                                                │
│  Middleware:                                                   │
│  isAuth.js  → verifies JWT cookie, attaches req.userId         │
│  multer.js  → stores uploaded resume in /public                │
│                                                                │
│  Services:                                                     │
│  openRouter.service.js → askAi() — calls OpenRouter chat API   │
│  razorpay.service.js   → Razorpay SDK instance                 │
└──────────┬───────────────────────┬────────────────────────────┘
           │                       │
           ↓                       ↓
  ┌─────────────────┐    ┌──────────────────────┐
  │  MongoDB Atlas   │    │   External APIs       │
  │                  │    │                        │
  │  User            │    │  OpenRouter            │
  │  Interview       │    │  (gpt-4o-mini)         │
  │  Payment         │    │                        │
  │                  │    │  Razorpay              │
  │                  │    │  Firebase Auth (client)│
  └─────────────────┘    └──────────────────────┘
```

---

## 5. Project Structure

```
PrepMind.AI/
│
├── client/                              # React frontend (Vite)
│   ├── public/
│   │   └── img1.png
│   │
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.jsx                 # Landing page
│   │   │   ├── Auth.jsx                 # Google Sign-In
│   │   │   ├── InterviewPage.jsx        # Setup → Interview → Report (3-step flow)
│   │   │   ├── InterviewHistory.jsx     # List of past interviews
│   │   │   ├── InterviewReport.jsx      # Single report view + PDF export
│   │   │   └── Pricing.jsx              # Credit plans + Razorpay checkout
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── AuthModel.jsx            # Google auth modal
│   │   │   ├── Timer.jsx                # Per-question countdown timer
│   │   │   ├── Step1SetUp.jsx           # Resume upload + role/experience/mode
│   │   │   ├── Step2Interview.jsx       # Live Q&A flow, voice narration
│   │   │   └── Step3Report.jsx          # Final score + breakdown
│   │   │
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   └── userSlice.js             # setUserData reducer
│   │   │
│   │   ├── utils/
│   │   │   └── firebase.js              # Firebase config + Google provider
│   │   │
│   │   └── App.jsx                      # Router — 6 routes + current-user check
│   │
│   ├── .env                             # VITE_FIREBASE_APIKEY, VITE_RAZORPAY_KEY_ID
│   ├── vite.config.js
│   ├── tailwind.config.js (via @tailwindcss/vite)
│   └── package.json
│
└── server/                              # Node.js backend
    ├── src/
    │   ├── controllers/
    │   │   ├── auth.controller.js       # googleAuth, logout
    │   │   ├── user.controller.js       # getCurrentUser
    │   │   ├── interview.controller.js  # resume analysis, Q generation, scoring, reports
    │   │   └── payment.controller.js    # createOrder, verifyPayment
    │   │
    │   ├── models/
    │   │   ├── user.model.js            # name, email, credits
    │   │   ├── interview.model.js       # role, experience, mode, questions[], finalScore
    │   │   └── payment.model.js         # razorpay order/payment tracking
    │   │
    │   ├── routes/
    │   │   ├── auth.route.js
    │   │   ├── user.route.js
    │   │   ├── interview.route.js
    │   │   └── payment.route.js
    │   │
    │   ├── middleware/
    │   │   ├── isAuth.js                # JWT cookie verification
    │   │   └── multer.js                # resume upload handling
    │   │
    │   ├── db/
    │   │   └── index.js                 # mongoose.connect()
    │   │
    │   ├── utils/
    │   │   └── tokens.js                # JWT sign helper (7-day expiry)
    │   │
    │   ├── constant.js                  # DB_NAME
    │   └── app.js                       # Express app setup
    │
    ├── services/
    │   ├── openRouter.service.js        # askAi() — OpenRouter REST call
    │   └── razorpay.service.js          # Razorpay instance
    │
    ├── public/temp/                     # temp storage for uploaded resumes
    ├── index.js                         # Entry point — connectDB then app.listen
    ├── .env
    └── package.json
│
└── README.md
```

---

## 6. Database — Models

### Collection: `users`

```js
const userSchema = new Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  credits:  { type: Number, default: 100 },   // every new user starts with 100 credits
}, { timestamps: true });
```

### Collection: `interviews`

```js
const questionsSchema = new mongoose.Schema({
  question:      String,
  difficulty:    String,   // "easy" | "medium" | "hard"
  timeLimit:     Number,   // seconds — 60/60/90/90/120
  answer:        String,
  feedback:      String,
  score:         { type: Number, default: 0 },
  confidence:    { type: Number, default: 0 },
  communication: { type: Number, default: 0 },
  correctness:   { type: Number, default: 0 },
});

const interviewSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  role:       { type: String, required: true },
  experience: { type: String, required: true },
  mode:       { type: String, enum: ["HR", "Technical"], required: true },
  resumeText: String,
  questions:  [questionsSchema],
  finalScore: { type: Number, default: 0 },
  status:     { type: String, enum: ["Incompleted", "completed"], default: "Incompleted" },
}, { timestamps: true });
```

### Collection: `payments`

```js
const paymentSchema = new mongoose.Schema({
  userId:            { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  planId:            String,
  amount:            Number,
  credits:           Number,
  razorpayOrderId:   String,
  razorpayPaymentId: String,
  status:            { type: String, enum: ["created", "paid", "failed"], default: "created" },
}, { timestamps: true });
```

---

## 7. Credit & Scoring System — Complete Math

### 💳 Credits

```
New user default credits             = 100
Cost per interview (question gen)    = 50 credits
Minimum credits to start an interview = 50
```

### 🧮 Per-Question Evaluation (AI-scored, 0–10 each)

```
confidence, communication, correctness  →  scored by AI per answer
finalScoreForQuestion = round(avg(confidence, communication, correctness))
```

- If no answer is submitted → `score = 0`, feedback = *"you did not submit an answer"*
- If `timeTaken > question.timeLimit` → `score = 0`, feedback = *"time Limit exceeded — Answer not evaluated"*

### 🏁 Final Interview Score (on Finish)

```
finalScore        = totalScore / totalQuestions
avgConfidence     = totalConfidence / totalQuestions
avgCommunication  = totalCommunication / totalQuestions
avgCorrectness    = totalCorrectness / totalQuestions
```
> All values are rounded to 1 decimal place before being sent to the frontend.

### ⏱️ Difficulty & Time Curve (fixed, per interview)

| Question | Difficulty | Time Limit |
|:---:|:---:|:---:|
| 1 | Easy | 60s |
| 2 | Easy | 60s |
| 3 | Medium | 90s |
| 4 | Medium | 90s |
| 5 | Hard | 120s |

---

## 8. Backend — API Reference

### Base URL

```
Production: https://interview-iq-dygw.onrender.com/api
Local:      http://localhost:8000/api
```

### Auth — `/api/auth`

| Method | Endpoint | Description | Protected |
|:---:|---|---|:---:|
| POST | `/google` | Google login/signup (name, email) | No |
| GET | `/logout` | Clears the auth cookie | No |

### User — `/api/user`

| Method | Endpoint | Description | Protected |
|:---:|---|---|:---:|
| GET | `/current-user` | Returns logged-in user info | Yes |

### Interview — `/api/interview`

| Method | Endpoint | Description | Protected |
|:---:|---|---|:---:|
| POST | `/resume` | Upload resume (PDF) → AI extracts role/experience/skills/projects | Yes |
| POST | `/generate-questions` | Generates 5 AI questions, deducts 50 credits | Yes |
| POST | `/submit-answer` | Submits + scores one answer | Yes |
| POST | `/finish` | Finalizes interview, computes averages | Yes |
| GET | `/get-interview` | Lists all past interviews for the user | Yes |
| GET | `/report/:id` | Full report for one interview | Yes |

### Payment — `/api/payment`

| Method | Endpoint | Description | Protected |
|:---:|---|---|:---:|
| POST | `/order` | Creates a Razorpay order for a credit plan | Yes |
| POST | `/verify` | Verifies payment signature, adds credits | Yes |

> ℹ️ All protected routes require a valid `token` cookie (JWT), checked by the `isAuth` middleware.

---

## 9. Backend — Code Walkthrough

### `index.js` — Entry Point

```js
import connectDB from "./src/db/index.js";
import dotenv from "dotenv";
dotenv.config();
import { app } from "./src/app.js";

connectDB()
  .then(() => {
    app.listen(process.env.PORT, () => {
      console.log(`server is running on port ${process.env.PORT}`);
    });
  })
  .catch((error) => console.log("error in connecting db", error));
```

### `app.js` — Express Setup

```js
app.use(cookieParser());
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
}));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/api/interview", interviewRoute);
app.use("/api/payment", paymentRouter);
```

### `isAuth.js` — Auth Middleware

```js
const isAuth = async (req, res, next) => {
  try {
    let { token } = req.cookies;
    if (!token) return res.status(400).json({ message: "user does not have a token" });

    const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
    if (!verifyToken) return res.status(400).json({ message: "user does not have a valid token" });

    req.userId = verifyToken.userid;
    next();
  } catch (error) {
    return res.status(400).json({ message: `isAuth error ${error}` });
  }
};
```

### `analyzeResume` — PDF → Text → AI

```js
// 1. Multer stores the uploaded PDF on disk
const fileBuffer = await fs.promises.readFile(filepath);
const uint8Array = new Uint8Array(fileBuffer);

// 2. pdfjs-dist parses the binary PDF
const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

// 3. Extract text page by page
let resumeText = "";
for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
  const page = await pdf.getPage(pageNum);
  const content = await page.getTextContent();
  resumeText += content.items.map(item => item.str).join(" ") + "\n";
}
resumeText = resumeText.replace(/\s+/g, " ").trim();

// 4. Send to AI, ask for strict JSON: role, experience, projects, skills
const aiResponse = await askAi(messages);
const parsed = JSON.parse(aiResponse);

// 5. Clean up the temp file
fs.unlinkSync(filepath);
```

### `generateQuestion` — Credit Check + AI Prompt

```js
if (user.credits < 50) {
  return res.status(400).json({ message: "not enough credits min 50 req" });
}
// ...builds a system prompt demanding exactly 5 questions,
// one per line, 15–25 words each, difficulty easy→easy→medium→medium→hard

const questionsArray = aiResponse
  .split("\n")
  .map(q => q.trim())
  .filter(q => q.length > 0)
  .slice(0, 5);          // guarantees exactly 5, even if AI over-generates

user.credits -= 50;
await user.save();

const interview = await Interview.create({
  userId: user._id, role, experience, mode, resumeText: safeResume,
  questions: questionsArray.map((q, index) => ({
    question: q,
    difficulty: ["easy","easy","medium","medium","hard"][index],
    timeLimit: [60,60,90,90,120][index],
  })),
});
```

### `submitAnswer` — AI Evaluation per Question

```js
// Edge cases handled first
if (!answer) { question.score = 0; question.feedback = "you did not submit an answer"; }
if (timeTaken > question.timeLimit) { question.score = 0; question.feedback = "time Limit exceeded..."; }

// Otherwise, AI scores confidence/communication/correctness (0-10) + feedback
const aiResponse = await askAi(messages);
const parsed = JSON.parse(aiResponse);
question.score = parsed.finalScore;
question.confidence = parsed.confidence;
question.communication = parsed.communication;
question.correctness = parsed.correctness;
question.feedback = parsed.feedback;
await interview.save();
```

### `finishInterview` — Averaging Logic

```js
interview.questions.forEach((q) => {
  totalScore += q.score || 0;
  totalConfidence += q.confidence || 0;
  totalCommunication += q.communication || 0;
  totalCorrectness += q.correctness || 0;
});

const finalScore = totalQuestions ? totalScore / totalQuestions : 0;
interview.finalScore = finalScore;
interview.status = "completed";
await interview.save();
```

---

## 10. Frontend — Pages & Components

### `App.jsx` — Session Bootstrap

```jsx
useEffect(() => {
  const getUser = async () => {
    try {
      const result = await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true });
      dispatch(setUserData(result.data));
    } catch (error) {
      dispatch(setUserData(null));
    }
  };
  getUser();
}, [dispatch]);
```
On every app load, this checks the `token` cookie against the backend and hydrates Redux with the current user (or `null` if not logged in).

### `InterviewPage.jsx` — 3-Step Flow

- **Step1SetUp.jsx** — resume upload, role/experience/mode selection, calls `/resume` then `/generate-questions`.
- **Step2Interview.jsx** — renders one question at a time with a `Timer`, uses the Web Speech API for voice narration/answer capture, calls `/submit-answer` after each question.
- **Step3Report.jsx** — calls `/finish`, displays the final score, confidence/communication/correctness breakdown, and offers a PDF export.

### `Timer.jsx`
Per-question countdown built off each question's `timeLimit` (60/60/90/90/120s). When time runs out, the answer is auto-submitted (or marked as time-exceeded on the backend).

### `InterviewReport.jsx`
Fetches `/api/interview/report/:id`, renders a `Recharts` breakdown of confidence/communication/correctness, and uses `jsPDF` + `jsPDF-AutoTable` to generate a downloadable report.

### `Pricing.jsx`
Displays credit plans and triggers the Razorpay checkout flow using `/api/payment/order` + `/api/payment/verify`.

### Redux — `userSlice.js`

```js
const userSlice = createSlice({
  name: "user",
  initialState: { userData: null },
  reducers: {
    setUserData: (state, action) => { state.userData = action.payload; },
  },
});
```
Single source of truth for whether a user is logged in and their current credit balance.

---

## 11. AI — Prompt Engineering (OpenRouter)

**Why OpenRouter instead of calling a model SDK directly?**
A single REST endpoint (`https://openrouter.ai/api/v1/chat/completions`) fronts many AI models. Instead of writing separate integration code per provider, the app sends the same `messages` array format and lets OpenRouter route it to the configured model — currently `openai/gpt-4o-mini`.

```js
const response = await axios.post(
  "https://openrouter.ai/api/v1/chat/completions",
  { model: "openai/gpt-4o-mini", messages },
  { headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` } }
);
const content = response?.data?.choices?.[0]?.message?.content;
```

**Three distinct prompts are used across the app:**

1. **Resume parsing** — strict JSON output: `role`, `experience`, `projects`, `skills`.
2. **Question generation** — persona "real human interviewer," exactly 5 questions, 15–25 words each, one per line, fixed easy→hard difficulty curve.
3. **Answer evaluation** — persona "professional human interviewer," scores confidence/communication/correctness (0–10), returns strict JSON with a 10–15 word human-style feedback line.

> Constraining output format (line-based for questions, strict JSON for parsing/evaluation) keeps the AI's response reliably parseable — the code defensively `.trim()`s, `.filter()`s, and `.slice(0, 5)`s the question list in case the model over/under-generates.

---

## 12. Payments — Razorpay Flow

```
1. Frontend (Pricing.jsx) → POST /api/payment/order { planId, amount, credits }
2. Backend creates a Razorpay order (amount in paise) and a Payment doc with status "created"
3. Frontend opens Razorpay Checkout using the order id
4. On success, frontend → POST /api/payment/verify { razorpay_order_id, razorpay_payment_id, razorpay_signature }
5. Backend re-computes the HMAC SHA-256 signature using RAZORPAY_KEY_SECRET
   and compares it against razorpay_signature — rejects if mismatched
6. On match: Payment.status = "paid", User.credits incremented via $inc
```

```js
const expectedSignature = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(razorpay_order_id + "|" + razorpay_payment_id)
  .digest("hex");

if (expectedSignature !== razorpay_signature) {
  return res.status(400).json({ message: "invalid payment signature" });
}
```

---

## 13. Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Firebase project with Google Auth enabled
- OpenRouter API key
- Razorpay account (Key ID & Secret)

### Step 1 — Clone
```bash
git clone <your-repo-url>
cd PrepMind.AI
```

### Step 2 — Backend
```bash
cd server
npm install
```

Create `server/.env`:
```env
PORT=8000
CORS_ORIGIN=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Run the backend:
```bash
npm run dev
# server is running on port 8000
```

### Step 3 — Frontend
```bash
cd ../client
npm install
```

Create `client/.env`:
```env
VITE_FIREBASE_APIKEY=your_firebase_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```
> Update `authDomain`, `projectId`, `storageBucket`, etc. in `client/src/utils/firebase.js` to match your own Firebase project.

Run the frontend:
```bash
npm run dev
# Local: http://localhost:5173
```

### Step 4 — Verify
- Open `http://localhost:5173` — landing page should load.
- Sign in with Google → Redux should populate `userData`.
- Upload a resume in `/interview` → questions should generate.
- Open `http://localhost:8000/test-me` — should return `{ "message": "Hello from the server! Code works!" }`.

---

## 14. Deployment Guide

### MongoDB Atlas
```
1. cloud.mongodb.com → Create a free M0 cluster
2. Network Access → Add IP 0.0.0.0/0 (allow all)
3. Database Access → Create a read/write user
4. Copy the connection string into MONGO_URI
```

### Backend — Render
```
1. render.com → New → Web Service
2. Connect your GitHub repo
3. Root Directory: server
   Build Command:  npm install
   Start Command:  node index.js
4. Add environment variables (PORT, MONGO_URI, JWT_SECRET,
   OPENROUTER_API_KEY, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, CORS_ORIGIN)
5. Deploy → note the URL: https://interview-iq-dygw.onrender.com
```
> ⚠️ Render free tier note: the server sleeps after ~15 minutes of inactivity — first request after idle will be slow (cold start).

### Frontend — Render (Static/Web Service)
```
1. render.com → New → Static Site (or Web Service, depending on setup)
2. Root Directory: client
   Build Command:  npm install && npm run build
   Publish Directory: dist
3. Environment Variables: VITE_FIREBASE_APIKEY, VITE_RAZORPAY_KEY_ID
4. Deploy → note the URL: https://prepmind-client.onrender.com/
```
> Update `ServerUrl` in `client/src/App.jsx` to point at the deployed backend, and update `CORS_ORIGIN` on the backend to the deployed frontend URL once both are live.

### ✅ Production Checklist
- [ ] Set cookies as `secure: true` (see comment in `auth.controller.js` / `index.js`)
- [ ] Update `CORS_ORIGIN` to the live frontend URL
- [ ] Switch Razorpay keys from test to live mode when ready

---

## 15. Environment Variables

### `server/.env`

| Variable | Required | Description |
|---|:---:|---|
| `PORT` | ✅ | Server port |
| `CORS_ORIGIN` | ✅ | Allowed frontend origin |
| `MONGO_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret used to sign auth cookies |
| `OPENROUTER_API_KEY` | ✅ | For resume parsing, Q-gen, scoring |
| `RAZORPAY_KEY_ID` | ✅ | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | ✅ | Razorpay secret (order + signature verify) |

### `client/.env`

| Variable | Required | Description |
|---|:---:|---|
| `VITE_FIREBASE_APIKEY` | ✅ | Firebase Google Auth API key |
| `VITE_RAZORPAY_KEY_ID` | ✅ | Razorpay public key (checkout) |

> ⚠️ **Important:** The `VITE_` prefix is required — Vite only exposes env vars with this prefix to browser code.

---

## 16. Known Bugs & Limitations

| # | Bug / Limitation | File | Status | Notes / Fix |
|:---:|---|---|---|---|
| 1 | Credits are deducted for question generation *before* confirming the questions were saved successfully in all edge cases | `interview.controller.js` | Known limitation | Wrap deduction + interview creation in a transaction |
| 2 | If a question is scored 0 due to a real evaluation failure (not user's fault), it's counted the same as a skipped question in the final average | `interview.controller.js` (`finishInterview`) | Known limitation | Distinguish "not answered" vs "AI error" |
| 3 | AI response parsing (`JSON.parse(aiResponse)`) can throw if the model returns malformed JSON | `interview.controller.js` | Fragile | Wrap in try/catch with a retry or fallback prompt |
| 4 | `ServerUrl` is hardcoded in `App.jsx` rather than read from an env variable | `client/src/App.jsx` | Minor | Move to `VITE_API_URL` |
| 5 | Voice narration (Web Speech API) can fail to load voices on first render | `Step2Interview.jsx` | Known bug | Listen for `onvoiceschanged` before calling `speak()` |
| 6 | Mic is not stopped while the AI/browser is speaking the question | `Step2Interview.jsx` | Known bug | Pause mic during speech synthesis |
| 7 | Render free tier cold start (~30–50s) on both frontend and backend | Deployment | Known | Use a keep-alive ping (e.g., UptimeRobot) |
| 8 | No pagination on Interview History for users with many interviews | `InterviewHistory.jsx` | Feature gap | Add server-side pagination |

---

## 17. Future Scope

### 🔜 Short-Term (3–6 months)
- Move `ServerUrl` and other hardcoded URLs into environment variables for cleaner multi-environment deploys.
- Add retry logic around AI calls (resume parsing, question generation, scoring) to gracefully handle malformed JSON.
- Add a "practice mode" that doesn't cost credits, with a smaller/lighter question set.
- Improve the voice-interview experience — fix mic/speech-synthesis timing issues.

### 🚧 Mid-Term (6–18 months)
- Video-based mock interviews with webcam eye-contact/engagement feedback.
- Role-specific question banks curated per industry (SDE, Data, Product, Marketing, etc.) blended with AI generation.
- Trend graphs across a user's interview history (score over time, strongest/weakest skill areas).
- Team/organization accounts for colleges or bootcamps to track candidate readiness at scale.

### 🌌 Long-Term (18+ months)
- Real-time mock "panel" interviews with multiple AI personas (technical + HR + hiring manager).
- Integration with job boards to auto-tailor interview prep to a specific job description.
- Proctoring signals (tab-switch detection, etc.) for realistic high-stakes practice, as noted in the project's own TODOs.

---

## 18. Interview Q&A — Complete Guide

### A. Problem & Solution

**Q: Why this project? What gap does it fill?**
A: Most interview prep tools give generic questions that ignore your actual resume, role, or experience. PrepMind.AI reads your resume, generates questions tailored to your role/experience/mode, times your answers, scores them on confidence/communication/correctness, and gives you a report you can revisit — turning a static question bank into a full feedback loop.

**Q: How is a question set generated for a specific candidate?**
A: The resume is parsed into `role`, `experience`, `projects`, and `skills`. Along with the user-selected `mode` (HR/Technical), all of this is sent as the user prompt to the AI with a system prompt that enforces a strict format: exactly 5 questions, one per line, 15–25 words each, difficulty curve easy→easy→medium→medium→hard.

### B. Architecture & Backend

**Q: Walk me through a request from frontend to database, end-to-end.**
A: User submits their resume on `/interview`. Axios (with `withCredentials: true`) POSTs to `/api/interview/resume`. Express routes it through `isAuth` (verifies the JWT cookie, sets `req.userId`), then `multer` (stores the PDF on disk), then `analyzeResume`. The controller reads the file, extracts text via `pdfjs-dist`, sends it to OpenRouter, parses the JSON response, deletes the temp file, and returns the structured resume data to the frontend.

**Q: How does authentication work here — sessions or tokens?**
A: Stateless JWT stored in an HTTP-only cookie. On Google sign-in, the backend creates/finds the `User`, signs a JWT (`{ userid }`, 7-day expiry) via `tokens.js`, and sets it as a cookie (`httpOnly: true, secure: true, sameSite: "none"`). Every protected route runs through `isAuth`, which verifies the JWT and attaches `req.userId` for controllers to use.

**Q: Why Express 5 and ES Modules?**
A: Express 5 has improved native handling of async errors and is the current major version. ES Modules (`"type": "module"`) give native `import`/`export` syntax without a Babel/transpilation step, and are the modern JavaScript standard across both the client (Vite/React) and server code.

**Q: How are resumes converted from PDF to text?**
A: Multer stores the uploaded PDF as a binary file. `fs.promises.readFile` loads it into a `Buffer`, which is converted to a `Uint8Array`. `pdfjs-dist` parses that into a PDF document object, and for each page, `getTextContent()` returns individual text snippets (`item.str`) which are joined with spaces and concatenated across pages. Extra whitespace is then collapsed with a regex before sending the text to the AI.

**Q: Why deduct credits before generating questions instead of after?**
A: The code deducts credits right after the AI successfully returns a valid, non-empty question list — not before calling the AI. This avoids charging users for a failed/empty AI response, though the code comments flag this as an area to harden further with transactional guarantees (see Known Bugs).

### C. Database & Data

**Q: What's stored in the `Interview` document as the interview progresses?**
A: Each interview document holds an embedded array of `questions`, each with its own `question`, `difficulty`, `timeLimit`, and (once answered) `answer`, `feedback`, `score`, `confidence`, `communication`, `correctness`. This embedded-array design means one document holds the entire interview lifecycle — no joins required to render a full report.

**Q: Why MongoDB/Mongoose here instead of a relational database?**
A: Each interview is naturally a nested document — a parent record (role, experience, mode) with an embedded array of question sub-documents. MongoDB's document model maps directly onto this without needing separate `questions` and `interviews` tables joined by foreign keys, which keeps both the schema and the queries (`Interview.findById`, `.questions[index]`) simple.

**Q: How does a user's credit balance get updated after a purchase?**
A: `verifyPayment` uses `User.findByIdAndUpdate(payment.userId, { $inc: { credits: payment.credits } }, { new: true })` — an atomic increment that adds the purchased credits to whatever the user's current balance is, avoiding race conditions from reading-then-writing a stale value.

### D. Frontend

**Q: How does the app know if a user is logged in when they open the site?**
A: On mount, `App.jsx`'s `useEffect` calls `/api/user/current-user` with `withCredentials: true`. If the JWT cookie is valid, the backend returns the user object and it's dispatched into Redux (`setUserData`); if not, it's set to `null`. This single check drives the logged-in/out UI state across the whole app.

**Q: Why Redux Toolkit here instead of plain React Context?**
A: The user's identity and credit balance are needed across many disconnected components — Navbar (show name/credits), Pricing (after purchase), InterviewPage (credit check), History (whose interviews to show). Redux Toolkit's `createSlice` gives a single, predictable global store with minimal boilerplate compared to wiring multiple Context providers.

**Q: How does the timed-question flow work on the frontend?**
A: Each question carries its own `timeLimit` (60/60/90/90/120s based on difficulty). `Timer.jsx` counts down for the current question; when time runs out (or the user submits early), the answer and elapsed `timeTaken` are POSTed to `/api/interview/submit-answer`, which the backend compares against `timeLimit` server-side as the source of truth (not trusting the client's clock alone).

**Q: How is the PDF report generated on the client?**
A: `jsPDF` combined with `jspdf-autotable` is used on `InterviewReport.jsx` to lay out the final score, per-question breakdown, and feedback into a downloadable PDF entirely in the browser — no server-side PDF generation is needed for this feature.

### E. AI

**Q: Why OpenRouter instead of calling OpenAI/Gemini directly?**
A: OpenRouter exposes one consistent REST API (`/chat/completions`) that can route to many different underlying models. If the model needs to change later (e.g., for cost or quality reasons), only the `model` string in `openRouter.service.js` changes — no rewritten integration code, no new SDK.

**Q: How do you keep the AI's output reliably parseable?**
A: Every prompt pins down an exact output contract — either "return ONLY valid JSON in this format: {...}" for structured data (resume parsing, scoring) or strict line-based rules ("one question per line," "do NOT number them") for the question list. The backend still defensively trims, filters empty lines, and slices to exactly 5 questions in case the model slightly over- or under-delivers.

**Q: How is answer evaluation kept fair and not just "always high scores"?**
A: The system prompt explicitly instructs the model to "be realistic and unbiased," "not give random high scores," and to score low if the answer is weak — with confidence, communication, and correctness scored independently on a 0–10 scale before being averaged into a `finalScore`.

### F. Payments & Deployment

**Q: How is a Razorpay payment verified as genuinely successful (not spoofed)?**
A: After the client-side checkout succeeds, the backend recomputes an HMAC-SHA256 signature from `razorpay_order_id + "|" + razorpay_payment_id` using the server-only `RAZORPAY_KEY_SECRET`, then compares it to the `razorpay_signature` sent by the client. Only on an exact match are credits added — this prevents a malicious client from just calling `/verify` with fake success data.

**Q: Why check `payment.status === "paid"` before processing again in `verifyPayment`?**
A: To make the endpoint idempotent — if `/verify` is called twice for the same order (e.g., a retried network request), credits shouldn't be added to the user's account twice.

**Q: What's the difference between `npm run dev` on the client vs the server?**
A: On the client, `vite` starts a dev server with Hot Module Replacement for instant UI updates. On the server, `nodemon` watches for file changes and auto-restarts the Express process — neither performs any production optimization; `vite build` is used separately to produce the deployable `dist/` bundle for the frontend.

---

<div align="center">

Made with ❤️ for better interview prep

</div>
