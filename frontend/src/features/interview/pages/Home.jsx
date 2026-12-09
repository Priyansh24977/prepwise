import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../../auth/hooks/useAuth.js';
import { useInterview } from '../hooks/useInterview.js';
import LoadingScreen from '../../../components/LoadingScreen.jsx';
import '../style/home.scss';
import '../../../style/responsive.scss';

export default function Home() {
  const { loading, generateReport, reports } = useInterview();
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [jobDescription, setJobDescription] = useState('');
  const [selfDescription, setSelfDescription] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const logout = async () => {
    await handleLogout();
    navigate('/login', { replace: true });
  };

  const chooseResume = (file) => {
    setError('');
    if (!file) return setResumeFile(null);
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload your resume as a PDF.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError('Resume must be smaller than 3 MB.');
      return;
    }
    setResumeFile(file);
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    setError('');
    if (!jobDescription.trim()) return setError('Add the target job description first.');
    if (!resumeFile && !selfDescription.trim()) return setError('Upload a PDF resume or add a short self-description.');

    setSubmitting(true);
    try {
      const report = await generateReport({ jobDescription: jobDescription.trim(), selfDescription: selfDescription.trim(), resumeFile });
      if (!report?._id) throw new Error('The report was not returned by the server. Please try again.');
      navigate(`/interview/${report._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Could not generate your interview plan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="workspace-loading"><LoadingScreen /></main>;

  return (
    <div className="workspace-home">
      <header className="workspace-nav">
        <Link to="/" className="workspace-brand">prepwise<span>.</span></Link>
        <nav aria-label="Main navigation">
          <Link className="nav-current" to="/">Interview strategy</Link>
          <Link to="/tools">Project defense <span className="nav-arrow">↗</span></Link>
          <span className="nav-user">{user?.username || user?.email}</span>
          <button type="button" onClick={logout} className="nav-logout">Sign out</button>
        </nav>
      </header>

      <main className="workspace-main">
        <section className="workspace-intro">
          <div>
            <p className="workspace-kicker">YOUR PREPARATION DESK <span>•</span> 01 / INTERVIEW STRATEGY</p>
            <h1>Make your next<br /><em>move deliberate.</em></h1>
            <p className="workspace-lede">Turn a role description and your experience into a practical interview strategy. No guesswork, just focused preparation.</p>
          </div>
          <aside className="intro-note"><span className="note-mark">✳</span><p>Start with the role. Bring your story. We'll help connect the two.</p></aside>
        </section>

        <section className="workspace-feature-row" aria-label="Preparation tools">
          <Link to="/tools" className="feature-link feature-link--dark"><span>02 / CODE DEFENSE</span><strong>Defend the work<br />you've built.</strong><small>Practice against your public GitHub repo ↗</small></Link>
          <Link to="/tools" className="feature-link"><span>03 / COMPANY PLANNER</span><strong>Map the rounds.<br />Make a plan.</strong><small>Turn a job description into a roadmap ↗</small></Link>
        </section>

        <section className="workspace-form-section">
          <div className="section-heading"><div><p className="workspace-kicker">BUILD A PERSONAL PLAN</p><h2>Tell us what you're preparing for.</h2></div><span className="section-index">01 — 02</span></div>
          {error && <div className="workspace-error" role="alert">{error}</div>}
          <form className="strategy-form" onSubmit={handleGenerate}>
            <div className="strategy-grid">
              <div className="strategy-field strategy-field--job">
                <div className="field-heading"><label htmlFor="job-description">Target job description</label><span>REQUIRED</span></div>
                <textarea id="job-description" value={jobDescription} onChange={e => setJobDescription(e.target.value)} maxLength={5000} placeholder="Paste the role, responsibilities, required skills and qualifications…" required />
                <small className="field-foot">{jobDescription.length.toLocaleString()} / 5,000 characters</small>
              </div>
              <div className="strategy-field strategy-field--profile">
                <div className="field-heading"><label>Your experience</label><span>RESUME OR NOTES</span></div>
                <button type="button" className={`resume-drop ${resumeFile ? 'has-file' : ''}`} onClick={() => fileRef.current?.click()}>
                  <span className="resume-icon">↑</span>
                  <strong>{resumeFile ? resumeFile.name : 'Choose a PDF resume'}</strong>
                  <small>{resumeFile ? `${(resumeFile.size / 1024).toFixed(0)} KB · Click to replace` : 'PDF only · Maximum 3 MB'}</small>
                </button>
                <input ref={fileRef} type="file" accept="application/pdf,.pdf" hidden onChange={e => chooseResume(e.target.files?.[0])} />
                {resumeFile && <button type="button" className="remove-file" onClick={() => { setResumeFile(null); if (fileRef.current) fileRef.current.value = ''; }}>Remove resume</button>}
                <div className="or-rule"><span>OR ADD A SHORT INTRODUCTION</span></div>
                <textarea className="self-notes" value={selfDescription} onChange={e => setSelfDescription(e.target.value)} maxLength={2500} placeholder="Your background, strongest skills, projects, or experience…" />
              </div>
            </div>
            <div className="strategy-submit-row"><p>Resume or self-description required. Your information stays within your account.</p><button type="submit" disabled={submitting || loading}>{submitting ? <><span className="workspace-spinner" /> Building your plan…</> : <>Build my interview strategy <span>↗</span></>}</button></div>
          </form>
        </section>

        {reports.length > 0 && <section className="workspace-history"><div className="section-heading"><div><p className="workspace-kicker">YOUR WORK SO FAR</p><h2>Recent interview plans</h2></div><span className="section-index">{String(reports.length).padStart(2, '0')} SAVED</span></div><div className="history-grid">{reports.map(report => <button type="button" className="history-card" key={report._id} onClick={() => navigate(`/interview/${report._id}`)}><span>{new Date(report.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span><strong>{report.title || 'Interview preparation plan'}</strong><small>Match score <b>{report.matchScore ?? '—'}%</b></small><i>Open report ↗</i></button>)}</div></section>}
      </main>
      <footer className="workspace-footer"><span>PREPWISE AI</span><p>Made for the work behind the offer.</p><span>PREPARE WITH PURPOSE ↗</span></footer>
    </div>
  );
}
