# AI Resume Analyzer & ATS Score Checker

A production-grade, full-stack web application for deterministic ATS resume scoring, independent resume structural quality checking, and Google Gemini LLM-powered resume enhancement suggestions.

---

## Features

- **PDF Resume Upload & Text Parsing**: Upload `.pdf` resumes (up to 5 MB) with server-side text extraction powered by PDF.js (`pdfjs-dist`).
- **Deterministic ATS Score (/100)**: Multi-factor scoring algorithm evaluating resume alignment against target job descriptions.
- **5-Factor ATS Score Breakdown**: Weighted evaluation across Keyword Match, Technical Skills, Resume Sections, Experience Relevance, and Education Relevance.
- **Resume Quality Score**: Independent structural check analyzing core sections, contact completeness, action verb density, and quantifiable impact metrics.
- **Skill & Keyword Gap Analysis**: Categorized matching for Technical Skills, Computer Science concepts, Tools & Platforms, and Stacks.
- **MERN/MEAN Stack Matching**: Component-aware detection of full-stack frameworks (MongoDB, Express, React, Node.js, Angular).
- **Google Gemini LLM Intelligence**: AI suggestions generated via `@google/genai` returning structured JSON advice.
- **Tailored Summary Generation**: Instant job-aligned professional summary rewrite with one-click clipboard copying.
- **Bullet Point Enhancements**: Contextual bullet point rewrites formatted in a clean `Current → Suggested` comparison layout with rationale.
- **Analysis History with MongoDB**: Non-blocking database persistence for completed resume evaluations.
- **Historical Analysis View & Management**: View full past reports in a clean modal view and delete past records with confirmation.
- **Responsive SaaS Interface**: Clean, professional design system tailored for desktop, tablet, and mobile displays.

---

## Tech Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: JavaScript (ES6+)
- **Styling**: Vanilla CSS with custom SaaS design tokens

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **PDF Extraction**: PDF.js (`pdfjs-dist`)

### AI & Intelligence
- **LLM SDK**: `@google/genai` (Google Gemini API)
- **Model**: `gemini-3.6-flash`

---

## Project Structure

```text
ai-resume-analyzer/
├── client/                     # Frontend React SPA
│   ├── src/
│   │   ├── components/         # Modular UI Components
│   │   │   ├── AiSuggestions.jsx
│   │   │   ├── AnalysisHistory.jsx
│   │   │   ├── AtsScoreCard.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── JobDescription.jsx
│   │   │   ├── KeywordAnalysis.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ResumeQualityCard.jsx
│   │   │   ├── ResumeUpload.jsx
│   │   │   └── ScoreBreakdown.jsx
│   │   ├── App.jsx             # Main Application Layout & State Orchestration
│   │   ├── index.css           # Global Design System & Responsive Styles
│   │   └── main.jsx            # React Entry Point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Backend Node.js Express API
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # Mongoose MongoDB Connection
│   │   ├── models/
│   │   │   └── Analysis.js     # Analysis History Mongoose Model
│   │   ├── routes/
│   │   │   ├── aiRoutes.js               # Gemini AI Suggestions Endpoint
│   │   │   ├── analysisRoutes.js         # History CRUD Endpoints
│   │   │   ├── atsRoutes.js              # ATS Scoring Endpoint
│   │   │   ├── jobDescriptionRoutes.js   # Job Description Endpoint
│   │   │   ├── resumeAnalysisRoutes.js   # Resume Quality Endpoint
│   │   │   └── resumeRoutes.js           # PDF Upload & Text Extraction Endpoint
│   │   ├── services/
│   │   │   └── geminiService.js          # Google Gemini LLM Integration
│   │   ├── utils/
│   │   │   ├── atsScorer.js              # Deterministic ATS Scoring Logic
│   │   │   └── resumeAnalyzer.js         # Resume Structural Quality Analyzer
│   │   └── server.js           # Express Application Entrypoint
│   ├── .env.example            # Environment Variables Template
│   └── package.json
├── docs/
│   └── screenshots/            # Product Screenshots & Media Assets
└── README.md
```

---

## How It Works

```text
[ Resume PDF Upload ] ──► [ PDF.js Text Extraction ]
                                   │
                                   ▼
[ Target Job Description ] ──► [ Deterministic ATS Scoring ] ──► [ Score Breakdown & Stack Analysis ]
                                   │
                                   ├─► [ Resume Quality Analysis ] (Independent Structure Check)
                                   │
                                   ├─► [ Google Gemini LLM ] ────► [ Structured AI Suggestions ]
                                   │
                                   └─► [ MongoDB Persistence ] ──► [ Analysis History UI ]
```

---

## ATS Scoring Formula

The ATS compatibility score (0–100) is calculated deterministically based on candidate resume and target job description alignment across five weighted factors:

- **Keyword Match (35%)**: Evaluates overlap between target job keywords and resume text.
- **Technical Skills (25%)**: Measures presence of core technologies, frameworks, and programming languages.
- **Resume Sections (15%)**: Checks for key structural resume headers (Experience, Skills, Education, Projects).
- **Experience Relevance (15%)**: Assesses role-related action verbs and professional experience context.
- **Education Relevance (10%)**: Checks degree level and academic qualifications matching job requirements.

---

## AI Suggestions Engine

The AI recommendation system leverages **Google Gemini LLM** (`gemini-3.6-flash`) with structured prompts and strict anti-hallucination rules:

- **Anti-Hallucination Constraints**: Does NOT invent past employers, job titles, or unearned technologies.
- **Cautious Skill Advice**: Recommends missing skills with cautious phrasing (*"Consider highlighting if you have hands-on experience"*).
- **Structured JSON Output**: Guarantees predictable JSON responses parsing cleanly into Overall Assessment, Summary Suggestion, Keyword Advice, Bullet Enhancements, Section Recommendations, and Top 5 Actionable Steps.

---

## Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local MongoDB instance running on port 27017 or a MongoDB Atlas URI
- **Google Gemini API Key**: Obtainable from Google AI Studio

### Setup Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/ai-resume-analyzer.git
   cd ai-resume-analyzer
   ```

2. **Setup Backend**:
   ```bash
   cd server
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file inside the `server/` directory:
   ```bash
   cp .env.example .env
   ```
   Edit `server/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   GEMINI_API_KEY=your_gemini_api_key_here
   MONGODB_URI=mongodb://127.0.0.1:27017/ai_resume_analyzer
   ```

4. **Setup Frontend**:
   ```bash
   cd ../client
   npm install
   ```

5. **Start MongoDB**:
   Ensure MongoDB service is active on `mongodb://127.0.0.1:27017`.

6. **Run Backend Server**:
   ```bash
   cd ../server
   npm run dev
   ```
   *(Backend starts on `http://localhost:5000`)*

7. **Run Frontend Application**:
   ```bash
   cd ../client
   npm run dev
   ```
   *(Frontend starts on `http://localhost:5173`)*

---

## Environment Variables

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Server HTTP port | `5000` |
| `NODE_ENV` | Application environment mode | `development` |
| `GEMINI_API_KEY` | Google Gemini API Key | `your_gemini_api_key_here` |
| `MONGODB_URI` | Connection URI for MongoDB | `mongodb://127.0.0.1:27017/ai_resume_analyzer` |

> [!CAUTION]
> Never commit actual `.env` files or secret API keys to version control. The `.env` file is excluded in `.gitignore`.

---

## API Endpoints Reference

### Core Analysis Endpoints
- **`POST /api/resume/upload`**: Accepts PDF file upload, extracts plain text using PDF.js.
- **`POST /api/job-description`**: Accepts and validates target job description string.
- **`POST /api/ats/analyze`**: Computes deterministic ATS compatibility score and 5-factor breakdown.
- **`POST /api/resume-analysis/analyze`**: Performs structural resume quality evaluation.
- **`POST /api/ai/resume-suggestions`**: Invokes Google Gemini LLM for structured resume enhancement suggestions.

### Analysis History Endpoints
- **`POST /api/analysis-history`**: Persists completed analysis report to MongoDB.
- **`GET /api/analysis-history`**: Retrieves all saved analysis history records sorted newest first.
- **`GET /api/analysis-history/:id`**: Retrieves single analysis history record by ObjectId.
- **`DELETE /api/analysis-history/:id`**: Deletes single analysis history record by ObjectId.

---

## Testing & Build Status

- **API Integration Suite**: Tested PDF extraction, ATS scoring, Quality Analyzer, Gemini AI suggestions, and MongoDB CRUD operations.
- **Production Client Build**: Verified via Vite build system (`npm run build` in `client/`). Zero compilation or linting errors.

---

## Screenshots

*(Place screenshot images in `docs/screenshots/` to display product previews)*

| Application View | Relative Path |
|---|---|
| Home & Analyzer Dashboard | `docs/screenshots/home.png` |
| ATS Score & Breakdown | `docs/screenshots/ats-analysis.png` |
| Gemini AI Suggestions | `docs/screenshots/ai-suggestions.png` |
| Analysis History & Modal | `docs/screenshots/history.png` |

---

## Future Roadmap

- **User Authentication & Workspaces**: Multi-user accounts with personal resume libraries.
- **Side-by-Side Resume Version Comparison**: Diff comparison between original and revised resume drafts.
- **PDF Report Export**: One-click download of full ATS and AI analysis reports as formatted PDFs.
- **Job Application Tracking (Kanban)**: Track job applications alongside target ATS scores.
- **Multi-LLM Provider Support**: Support for Anthropic Claude and OpenAI models.

---

## License

This project is licensed under the [MIT License](LICENSE).
