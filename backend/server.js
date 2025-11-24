
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import pdf from 'pdf-parse';
import fs from 'fs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Multer for file uploads
const upload = multer({ dest: 'uploads/' });

// In-memory stores (demo only)
let users = [];
let jobs = [];
let resumes = [];

// Seed some demo local jobs
jobs = [
  {
    id: 1,
    title: 'Junior Java Developer',
    company: 'TechSoft',
    location: 'Remote',
    skillsRequired: ['java', 'spring', 'sql'],
    description: 'Work on backend APIs and bug fixes for enterprise products.',
    applyLink: 'https://www.google.com/search?q=junior+java+developer+jobs'
  },
  {
    id: 2,
    title: 'Frontend React Intern',
    company: 'Webify',
    location: 'Bengaluru',
    skillsRequired: ['javascript', 'react', 'html', 'css'],
    description: 'Build UI components and fix UI bugs for client websites.',
    applyLink: 'https://www.google.com/search?q=frontend+react+internship'
  },
  {
    id: 3,
    title: 'Cloud & DevOps Trainee',
    company: 'CloudNova',
    location: 'Pune',
    skillsRequired: ['linux', 'aws', 'docker', 'git'],
    description: 'Assist in cloud deployments, CI/CD pipelines and monitoring.',
    applyLink: 'https://www.google.com/search?q=cloud+devops+trainee+jobs'
  }
];

// ======== HELPERS ========

function extractSkillsFromText(text) {
  if (!text) return [];
  const skillKeywords = [
    'java','python','c++','c','javascript','react','node','sql','mysql','mongodb',
    'html','css','spring','spring boot','aws','azure','gcp','linux','docker','kubernetes',
    'git','github','gitlab','oracle','pl/sql','mainframe','cloud','devops','frontend','backend'
  ];
  const lower = text.toLowerCase();
  const skills = new Set();
  for (const skill of skillKeywords) {
    if (lower.includes(skill)) skills.add(skill);
  }
  return Array.from(skills);
}

function calculateMatchScore(studentSkills, jobSkills) {
  if (!jobSkills || jobSkills.length === 0) return 0;
  if (!studentSkills || studentSkills.length === 0) return 0;
  const sset = new Set(studentSkills.map(s => s.toLowerCase()));
  let matched = 0;
  for (const js of jobSkills) {
    if (sset.has(js.toLowerCase())) matched++;
  }
  return Math.round((matched / jobSkills.length) * 100);
}

// ======== ROUTES ========

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Student Job Matcher API (Free Version) running' });
});

// Register simple user
app.post('/api/register', (req, res) => {
  const { name, email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  let user = users.find(u => u.email === email);
  if (!user) {
    user = { id: users.length + 1, name, email };
    users.push(user);
  }
  res.json(user);
});

// Upload resume as PDF (no AI, only text + skills)
app.post('/api/upload-resume-file', upload.single('resume'), async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId required' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'PDF resume file required (field name: resume)' });
  }

  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);
    const resumeText = pdfData.text || '';

    const skills = extractSkillsFromText(resumeText);

    const resume = {
      id: resumes.length + 1,
      userId: parseInt(userId),
      resumeText,
      skills
    };

    const existingIndex = resumes.findIndex(r => r.userId === parseInt(userId));
    if (existingIndex >= 0) {
      resumes[existingIndex] = resume;
    } else {
      resumes.push(resume);
    }

    fs.unlink(req.file.path, () => {});

    res.json(resume);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to parse resume PDF' });
  }
});

// Get simple analysis (just text + skills) for a user
app.get('/api/analysis/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const resume = resumes.find(r => r.userId === userId);
  if (!resume) {
    return res.status(404).json({ error: 'No resume found for this user' });
  }
  res.json({
    resumeText: resume.resumeText,
    skills: resume.skills
  });
});

// Get matched local jobs
app.get('/api/matches/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const resume = resumes.find(r => r.userId === userId);
  if (!resume) {
    return res.status(404).json({ error: 'No resume found for this user' });
  }
  const studentSkills = resume.skills;
  const matches = jobs.map(job => {
    const score = calculateMatchScore(studentSkills, job.skillsRequired);
    return { ...job, matchScore: score };
  }).sort((a, b) => b.matchScore - a.matchScore);
  res.json({ resume, matches });
});

// Create local job (admin/demo)
app.post('/api/jobs', (req, res) => {
  const { title, company, location, skillsRequired, description, applyLink } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'title and company are required' });
  }
  const job = {
    id: jobs.length + 1,
    title,
    company,
    location: location || 'Not specified',
    skillsRequired: skillsRequired || [],
    description: description || '',
    applyLink: applyLink || ''
  };
  jobs.push(job);
  res.json(job);
});

// Get all local jobs
app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

// Demo apply endpoint
app.post('/api/apply', (req, res) => {
  const { userId, jobId } = req.body;
  if (!userId || !jobId) {
    return res.status(400).json({ error: 'userId and jobId required' });
  }
  res.json({
    message: 'Application recorded (demo). In real app, this would forward to company or external ATS.',
    userId,
    jobId
  });
});

app.listen(PORT, () => {
  console.log(`Backend server (Free Version) running on http://localhost:${PORT}`);
});
