
import React, { useState, useEffect } from 'react';

const API_BASE = '';

function App() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [user, setUser] = useState(null);

  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [matches, setMatches] = useState([]);
  const [jobsSeed, setJobsSeed] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(API_BASE + '/api/jobs')
      .then(res => res.json())
      .then(setJobsSeed)
      .catch(console.error);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch(API_BASE + '/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        setStep(2);
      } else {
        setMessage(data.error || 'Registration failed');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setResumeFile(e.target.files[0]);
    }
  };

  const handleUploadResume = async (e) => {
    e.preventDefault();
    if (!user) {
      setMessage('Please register first.');
      return;
    }
    if (!resumeFile) {
      setMessage('Please choose a PDF resume file.');
      return;
    }

    setLoading(true);
    setMessage('');
    setAnalysis(null);
    setMatches([]);

    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      formData.append('userId', user.id);

      const res = await fetch(API_BASE + '/api/upload-resume-file', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Failed to upload or parse resume');
        return;
      }

      // Load analysis (text + skills)
      const analysisRes = await fetch(API_BASE + `/api/analysis/${user.id}`);
      const analysisData = await analysisRes.json();
      if (analysisRes.ok) {
        setAnalysis(analysisData);
      }

      // Load local matches
      const matchesRes = await fetch(API_BASE + `/api/matches/${user.id}`);
      const matchesData = await matchesRes.json();
      if (matchesRes.ok) {
        setMatches(matchesData.matches || []);
      }

      setStep(3);
    } catch (err) {
      console.error(err);
      setMessage('Something went wrong while processing your resume.');
    } finally {
      setLoading(false);
    }
  };

  const openApplyLink = (link) => {
    if (!link) return;
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Student Job Matcher – Free Version</h1>
        <p style={styles.subtitle}>
          Upload your resume (PDF). We&apos;ll read it, extract your skills, and match you against demo jobs locally.
          No external APIs or paid keys required.
        </p>

        {message && <p style={styles.message}>{message}</p>}
        {loading && <p style={styles.loading}>Processing... please wait.</p>}

        {/* Step 1: Register */}
        {step === 1 && (
          <form onSubmit={handleRegister} style={styles.form}>
            <h2 style={styles.sectionTitle}>1. Register</h2>
            <input
              style={styles.input}
              placeholder="Full Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
            <input
              style={styles.input}
              placeholder="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
            <button style={styles.button} type="submit">Continue</button>
          </form>
        )}

        {/* Step 2: Upload resume file */}
        {step === 2 && user && (
          <form onSubmit={handleUploadResume} style={styles.form}>
            <h2 style={styles.sectionTitle}>2. Upload Your Resume (PDF)</h2>
            <input
              style={styles.fileInput}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
            />
            <p style={styles.helperText}>
              Choose your latest resume in PDF format. We&apos;ll read the text, detect common tech skills,
              and try to match you with sample jobs.
            </p>
            <button style={styles.button} type="submit">Analyze Resume & Find Jobs</button>
          </form>
        )}

        {/* Step 3: Show analysis (text + skills) + matches */}
        {step >= 3 && user && (
          <div style={styles.resultsGrid}>
            {/* Left: Resume & Skills */}
            <div style={styles.leftPanel}>
              <h2 style={styles.sectionTitle}>3. Detected Skills</h2>
              {!analysis && <p style={styles.helperText}>No analysis yet.</p>}
              {analysis && (
                <div style={styles.analysisBox}>
                  <h3 style={styles.analysisTitle}>Skills</h3>
                  <div style={styles.chipRow}>
                    {(analysis.skills || []).map((s, idx) => (
                      <span key={idx} style={styles.chip}>{s}</span>
                    ))}
                    {(!analysis.skills || !analysis.skills.length) && (
                      <p style={styles.analysisText}>
                        No known skills detected. Try adding clear skill sections like &quot;Skills: Java, SQL, React&quot; in your resume.
                      </p>
                    )}
                  </div>

                  <h3 style={styles.analysisTitle}>Resume Text (preview)</h3>
                  <p style={styles.analysisText}>
                    {analysis.resumeText
                      ? analysis.resumeText.slice(0, 700) + (analysis.resumeText.length > 700 ? ' ...' : '')
                      : 'No text found in PDF. Make sure your resume is not an image-only scan.'}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Jobs */}
            <div style={styles.rightPanel}>
              <h2 style={styles.sectionTitle}>4. Job Matches (Demo)</h2>
              {!matches.length && (
                <p style={styles.helperText}>
                  No strong matches found in the demo data. Try adding more skills to your resume or adjusting the job seed.
                </p>
              )}
              {matches.map(job => (
                <div key={job.id} style={styles.jobCard}>
                  <div style={styles.jobHeader}>
                    <div>
                      <h3 style={styles.jobTitle}>{job.title}</h3>
                      <p style={styles.jobMeta}>{job.company} • {job.location}</p>
                    </div>
                    <div style={styles.matchBadge}>{job.matchScore}%</div>
                  </div>
                  <p style={styles.jobDesc}>{job.description}</p>
                  <p style={styles.jobSkills}>Required: {(job.skillsRequired || []).join(', ')}</p>
                  <button
                    style={styles.applyButton}
                    onClick={() => openApplyLink(job.applyLink)}
                    disabled={!job.applyLink}
                  >
                    Apply (opens job search)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer: Demo seeded jobs */}
        <div style={styles.footer}>
          <h3 style={styles.sectionTitle}>Demo Seeded Jobs (Local Only)</h3>
          {jobsSeed.map(job => (
            <p key={job.id} style={styles.jobMeta}>
              #{job.id} {job.title} @ {job.company} ({job.location})
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#020617',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    color: '#e5e7eb',
  },
  card: {
    maxWidth: '1200px',
    width: '100%',
    background: '#020617',
    borderRadius: '18px',
    padding: '24px',
    boxShadow: '0 25px 50px -12px rgba(15,23,42,0.75)',
    border: '1px solid #1f2937',
  },
  title: {
    fontSize: '26px',
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#9ca3af',
    marginBottom: '16px',
  },
  sectionTitle: {
    fontSize: '18px',
    marginTop: '8px',
    marginBottom: '8px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '16px',
  },
  input: {
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #374151',
    background: '#020617',
    color: '#e5e7eb',
  },
  fileInput: {
    padding: '6px 0',
    color: '#e5e7eb',
  },
  button: {
    marginTop: '4px',
    padding: '10px 12px',
    borderRadius: '999px',
    border: 'none',
    background: '#4f46e5',
    color: 'white',
    cursor: 'pointer',
    fontWeight: 600,
  },
  loading: {
    fontSize: '13px',
    color: '#bfdbfe',
    marginBottom: '8px',
  },
  resultsGrid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 1.4fr)',
    gap: '16px',
    marginTop: '8px',
  },
  leftPanel: {
    borderRight: '1px solid #1f2937',
    paddingRight: '12px',
  },
  rightPanel: {
    paddingLeft: '12px',
  },
  analysisBox: {
    borderRadius: '12px',
    border: '1px solid #1f2937',
    padding: '10px',
    background: '#020617',
  },
  analysisTitle: {
    fontSize: '14px',
    marginTop: '8px',
    marginBottom: '4px',
  },
  analysisText: {
    fontSize: '13px',
    color: '#d1d5db',
  },
  chipRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '6px',
  },
  chip: {
    padding: '4px 8px',
    borderRadius: '999px',
    border: '1px solid #4ade80',
    fontSize: '11px',
    background: 'rgba(22,163,74,0.15)',
  },
  jobCard: {
    padding: '10px',
    borderRadius: '12px',
    background: '#020617',
    border: '1px solid #1f2937',
    marginBottom: '8px',
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '8px',
  },
  jobTitle: {
    margin: 0,
    fontSize: '15px',
  },
  jobMeta: {
    fontSize: '13px',
    color: '#9ca3af',
    margin: 0,
  },
  jobDesc: {
    fontSize: '13px',
    margin: '6px 0',
    color: '#d1d5db',
  },
  jobSkills: {
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '6px',
  },
  matchBadge: {
    minWidth: '50px',
    height: '28px',
    borderRadius: '999px',
    border: '1px solid #4ade80',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 600,
    color: '#bbf7d0',
    background: 'rgba(22,163,74,0.15)',
  },
  applyButton: {
    padding: '7px 10px',
    borderRadius: '999px',
    border: '1px solid #4f46e5',ls
    background: 'transparent',
    color: '#e5e7eb',
    cursor: 'pointer',
    fontSize: '12px',
  },
  message: {
    padding: '6px 10px',
    borderRadius: '999px',
    background: 'rgba(59,130,246,0.1)',
    color: '#bfdbfe',
    fontSize: '13px',
    marginBottom: '6px',
  },
  helperText: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  footer: {
    marginTop: '16px',
    borderTop: '1px solid #1f2937',
    paddingTop: '8px',
  }
};

export default App;
