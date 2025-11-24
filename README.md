
# Student Job Matcher – Free Version (No API Keys)

Features:

- Upload resume as **PDF**
- Extract text from resume (using pdf-parse)
- Detect basic technical skills from resume text
- Match those skills against **local demo jobs**
- Show match score (%) for each job
- Simple "Apply" button that opens a Google search for that role
- Full React frontend + Node.js backend

No OpenAI, no Google Custom Search API, no external keys required.

---

## 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # optional, only sets PORT=4000
npm run dev
```

Backend runs at: `http://localhost:4000`

---

## 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

Vite dev server is configured to proxy `/api` to the backend.

---

## 3. Usage Flow

1. Open `http://localhost:5173` in your browser.
2. **Register** with your name and email (Step 1).
3. **Upload your resume** in PDF (Step 2).
4. The backend will:
   - Read the text from PDF using `pdf-parse`
   - Scan for known skills like Java, Python, React, SQL, AWS, etc.
   - Save your resume & skills in memory (for this demo run)
5. The frontend will:
   - Call `/api/analysis/:userId` to show:
     - Detected skills
     - A preview of your resume text
   - Call `/api/matches/:userId` to show:
     - Local demo jobs
     - Match score based on overlapping skills
     - An "Apply" button that opens a Google search for that kind of job

---

## 4. Important Notes

- All data is stored **in memory only** (Arrays in server.js). When we restart
  the backend, all users/resumes are cleared.
- This project is for **testing and learning**. For production we would:
  - Move users/resumes/jobs into a real database (PostgreSQL, MongoDB, etc.)
  - Add authentication and proper security
  - Possibly integrate real job APIs & AI-based resume analysis later.

---

## 5. Extending the Free Version

Once we are comfortable with this flow, i can extend it by:

- Adding more skill keywords in `extractSkillsFromText()`.
- Adding more sample jobs in the `jobs` array.
- Changing `applyLink` URLs to point to your own job portal or real job posts.
- Later, upgrading to the AI version by adding:
  - OpenAI API calls for deep resume understanding
  - Google Custom Search API for real-time job fetching
