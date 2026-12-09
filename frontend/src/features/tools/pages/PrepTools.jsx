import { useState } from 'react';
import { Link } from 'react-router';
import { defenseApi, plannerApi } from '../services/tools.api';
import '../style/tools.scss';

const getError = (error) => error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
const commaList = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);
const practiceHref = (type) => type === 'defense' ? '/tools' : '/';
const practiceLabel = (type) => type === 'defense' ? 'Project Defense' : 'Interview strategy';

export default function PrepTools() {
  const [mode, setMode] = useState('defense');
  const [busy, setBusy] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [repo, setRepo] = useState('');
  const [session, setSession] = useState(null);
  const [current, setCurrent] = useState(null);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [summary, setSummary] = useState(null);

  const [jd, setJd] = useState('');
  const [brochure, setBrochure] = useState(null);
  const [plan, setPlan] = useState(null);
  const [planDraft, setPlanDraft] = useState(null);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [examDate, setExamDate] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [hours, setHours] = useState(2);
  const [weak, setWeak] = useState('');
  const [schedule, setSchedule] = useState(null);

  const run = async (action, label = 'Working…') => {
    setBusy(true);
    setBusyAction(label);
    setError('');
    setNotice('');
    try {
      return await action();
    } catch (requestError) {
      setError(getError(requestError));
      return null;
    } finally {
      setBusy(false);
      setBusyAction('');
    }
  };

  const startDefense = () => run(async () => {
    const response = await defenseApi.create(repo.trim());
    setSession(response.data.session);
    setCurrent(null);
    setEvaluation(null);
    setSummary(null);
    setNotice(`Repository connected: ${response.data.session.repoName}`);
  }, 'Connecting repository…');

  const askQuestion = () => run(async () => {
    const response = await defenseApi.question(session._id);
    setCurrent(response.data.question);
    setAnswer('');
    setEvaluation(null);
  }, 'Preparing a short question…');

  const submitAnswer = () => run(async () => {
    const response = await defenseApi.answer(session._id, current._id, answer.trim());
    setEvaluation(response.data.evaluation);
  }, 'Reviewing your answer…');

  const finishDefense = () => run(async () => {
    const response = await defenseApi.get(session._id);
    setSummary(response.data.session);
  }, 'Building your scorecard…');

  const analyzeCompany = () => run(async () => {
    let payload;
    if (brochure) {
      payload = new FormData();
      payload.append('brochure', brochure);
    } else {
      payload = { jobDescription: jd.trim() };
    }
    const response = await plannerApi.analyze(payload);
    setPlan(response.data.plan);
    setPlanDraft(response.data.plan);
    setSchedule(null);
    setNotice('Your company blueprint is ready. Review and edit it before building a schedule.');
  }, 'Analysing company details…');

  const updateRound = (index, field, value) => {
    setPlanDraft((currentDraft) => ({
      ...currentDraft,
      rounds: currentDraft.rounds.map((round, roundIndex) => roundIndex === index ? { ...round, [field]: value } : round),
    }));
  };

  const saveBlueprint = () => run(async () => {
    const payload = {
      companyName: planDraft.companyName,
      eligibility: Array.isArray(planDraft.eligibility) ? planDraft.eligibility : commaList(planDraft.eligibility),
      tracks: Array.isArray(planDraft.tracks) ? planDraft.tracks : commaList(planDraft.tracks),
      timeline: planDraft.timeline,
      rounds: planDraft.rounds,
    };
    const response = await plannerApi.update(plan._id, payload);
    setPlan(response.data.plan);
    setPlanDraft(response.data.plan);
    setNotice('Blueprint changes saved.');
  }, 'Saving changes…');

  const makeSchedule = () => run(async () => {
    if (!start || !end || new Date(end) < new Date(start)) throw new Error('Choose a valid start date and an end date on or after it.');
    const response = await plannerApi.schedule(plan._id, {
      startDate: start,
      endDate: end,
      examDate: examDate || undefined,
      interviewDate: interviewDate || undefined,
      hoursPerDay: Number(hours),
      weakAreas: commaList(weak),
    });
    setSchedule(response.data.plan.schedule || response.data.schedule?.days || []);
    setPlan(response.data.plan);
    setNotice('Your daily preparation schedule has been created.');
  }, 'Creating your schedule…');

  const toggleTask = (day, task) => run(async () => {
    const response = await plannerApi.task(plan._id, day._id, task._id, !task.done);
    const updated = response.data.task;
    setSchedule((days) => days.map((item) => item._id !== day._id ? item : ({
      ...item,
      tasks: item.tasks.map((entry) => entry._id === task._id ? { ...entry, done: updated.done } : entry),
    })));
  }, 'Updating task…');

  const resetDefense = () => {
    setSession(null); setCurrent(null); setEvaluation(null); setSummary(null); setRepo(''); setError(''); setNotice('');
  };

  const resetPlanner = () => {
    setPlan(null); setPlanDraft(null); setSchedule(null); setJd(''); setBrochure(null); setStart(''); setEnd(''); setExamDate(''); setInterviewDate(''); setWeak(''); setError(''); setNotice('');
  };

  return (
    <main className="prep-tools">
      <header className="tools-top">
        <Link className="brand-mark" to="/">prepwise<span>.</span></Link>
        <div className="top-note"><span className="status-dot" /> Your next interview, better prepared</div>
        <Link className="back-link" to="/">← Dashboard</Link>
      </header>

      <section className="tools-hero">
        <div className="eyebrow">THE WORKSHOP <span>•</span> PRACTICE WITH PURPOSE</div>
        <h1>Prepare like you<br /><em>mean business.</em></h1>
        <p>Go beyond question banks. Understand your own code, map the hiring process, and build a plan that fits your timeline.</p>
        <div className="hero-stats"><span><b>01</b> Know your code</span><span><b>02</b> Know the process</span><span><b>03</b> Show up ready</span></div>
      </section>

      <nav className="tool-switch" aria-label="Preparation tools">
        <button className={mode === 'defense' ? 'active' : ''} onClick={() => { setMode('defense'); setError(''); }}><span>01</span> Project Defense <small>Code-aware mock viva</small></button>
        <button className={mode === 'planner' ? 'active' : ''} onClick={() => { setMode('planner'); setError(''); }}><span>02</span> Company Planner <small>Turn a JD into a roadmap</small></button>
      </nav>

      {error && <div className="tool-error" role="alert">{error}</div>}
      {notice && <div className="tool-notice" role="status">{notice}</div>}
      {busy && <div className="busy-line"><span /> {busyAction || 'Working on your preparation…'}</div>}

      {mode === 'defense' && (
        <section className="tool-content">
          {!session ? (
            <div className="work-card repo-card">
              <div className="card-index">DEFENSE MODE / 01</div>
              <h2>Let the interviewer<br />read your code.</h2>
              <p>Connect a public GitHub repository. PrepWise selects the README, package file and useful routes, controllers or models, then asks one grounded question at a time.</p>
              <label htmlFor="repo-url">PUBLIC REPOSITORY URL</label>
              <input id="repo-url" value={repo} onChange={(event) => setRepo(event.target.value)} placeholder="https://github.com/you/project" autoComplete="url" />
              <div className="card-foot"><span>Up to 15 files · 60 KB source context</span><button disabled={busy || !repo.trim()} onClick={startDefense}>{busy && busyAction === 'Connecting repository…' ? <><span className="tool-spinner" /> Connecting…</> : <>Start defense <b>↗</b></>}</button></div>
            </div>
          ) : !current ? (
            <div className="work-card session-card">
              <div className="card-index">LIVE SESSION / {session.repoName}</div>
              <div className="session-ready"><div className="ready-icon">⌘</div><div><h2>Repository loaded.</h2><p>{session.fileCount} source files selected. Ready for your first question?</p></div></div>
              <button className="primary-wide" disabled={busy} onClick={askQuestion}>{busy && busyAction === 'Preparing a short question…' ? <><span className="tool-spinner" /> Preparing…</> : <>Ask my first question <b>→</b></>}</button>
              <button className="text-action" disabled={busy} onClick={finishDefense}>{busy && busyAction === 'Building your scorecard…' ? <><span className="tool-spinner" /> Preparing scorecard…</> : <>View scorecard so far</>}</button>
            </div>
          ) : (
            <div className="work-card interview-card">
              <div className="card-index">CODE DEFENSE / QUESTION {session.questionCount || 'IN PROGRESS'}</div>
              <div className="question-meta"><span>{current.topic}</span><span className={`difficulty ${current.difficulty}`}>{current.difficulty}</span><code>{current.filePath}</code></div>
              <div className="question-prompt"><span>YOUR QUESTION</span><h2>{current.question}</h2><small>Keep it simple: explain the idea, then point to the code.</small></div>
              <label htmlFor="defense-answer">YOUR EXPLANATION</label>
              <textarea id="defense-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} rows={5} maxLength={3000} placeholder="Explain it in your own words. A few clear sentences are enough…" disabled={Boolean(evaluation)} />
              {evaluation && <div className="evaluation"><div className="score-number">{evaluation.score}<small>/10</small></div><div><h3>Here's the breakdown.</h3><p><b>What you covered</b></p><ul>{evaluation.correctPoints.map((point, index) => <li key={index}>{point}</li>)}</ul><p><b>What you missed</b></p><ul>{evaluation.missedPoints.map((point, index) => <li key={index}>{point}</li>)}</ul><p><b>A stronger answer</b></p><p>{evaluation.idealAnswer}</p></div></div>}
              <div className="card-foot"><span>Grounded in <b>{current.filePath}</b></span>{!evaluation ? <button disabled={busy || answer.trim().length < 3} onClick={submitAnswer}>{busy && busyAction === 'Reviewing your answer…' ? <><span className="tool-spinner" /> Reviewing…</> : <>Evaluate answer <b>↗</b></>}</button> : <button disabled={busy} onClick={askQuestion}>{busy && busyAction === 'Preparing a short question…' ? <><span className="tool-spinner" /> Preparing…</> : <>Next question <b>→</b></>}</button>}</div>
              <button className="text-action" disabled={busy} onClick={finishDefense}>{busy && busyAction === 'Building your scorecard…' ? <><span className="tool-spinner" /> Preparing scorecard…</> : <>Finish & view scorecard</>}</button>
            </div>
          )}

          {summary && <div className="work-card scorecard"><div className="card-index">SESSION SCORECARD</div><div className="score-number big">{summary.averageScore}<small>/10</small></div><h2>{summary.repoName}</h2><p>{summary.questions.length} questions asked. Keep working on the topics below.</p><h3>Topics to revisit</h3>{summary.weakTopics.length ? summary.weakTopics.map((topic) => <div className="weak-row" key={topic.topic}><span>{topic.topic}</span><b>{topic.average}/10</b></div>) : <p>No weak topics flagged yet — keep practicing.</p>}<button className="primary-wide" onClick={resetDefense}>Start another repository</button></div>}
        </section>
      )}

      {mode === 'planner' && (
        <section className="tool-content">
          {!plan && <div className="work-card planner-card">
            <div className="card-index">COMPANY PIPELINE / 02</div>
            <h2>Know the rounds.<br />Own the preparation.</h2>
            <p>Paste a job description or upload a company brochure PDF. PrepWise extracts likely rounds, tracks, eligibility and timeline into an editable blueprint.</p>
            <label htmlFor="company-jd">JOB DESCRIPTION</label>
            <textarea id="company-jd" rows={7} value={jd} onChange={(event) => { setJd(event.target.value); if (event.target.value) setBrochure(null); }} placeholder="Paste the job description or role brief here…" disabled={Boolean(brochure)} />
            <div className="or-rule"><span>OR UPLOAD A BROCHURE</span></div>
            <label className="file-picker" htmlFor="company-pdf">{brochure ? `Selected: ${brochure.name}` : 'Choose company brochure (PDF, max 3 MB)'}</label>
            <input id="company-pdf" type="file" accept="application/pdf,.pdf" onChange={(event) => { const file = event.target.files?.[0]; if (file && file.size > 3 * 1024 * 1024) { setError('Brochure must be smaller than 3 MB.'); return; } setBrochure(file || null); if (file) setJd(''); }} />
            <div className="card-foot"><span>PDF or text · analysis uses your configured Gemini provider</span><button disabled={busy || (!brochure && jd.trim().length < 80)} onClick={analyzeCompany}>{busy && busyAction === 'Analysing company details…' ? <><span className="tool-spinner" /> Analysing…</> : <>Build blueprint <b>↗</b></>}</button></div>
          </div>}

          {planDraft && <div className="work-card plan-result">
            <div className="card-index">BLUEPRINT / EDIT BEFORE YOU PLAN</div>
            <label htmlFor="plan-company">COMPANY / ROLE NAME</label>
            <input id="plan-company" value={planDraft.companyName || ''} onChange={(event) => setPlanDraft({ ...planDraft, companyName: event.target.value })} />
            <label htmlFor="plan-timeline">HIRING TIMELINE</label>
            <textarea id="plan-timeline" rows={3} value={planDraft.timeline || ''} onChange={(event) => setPlanDraft({ ...planDraft, timeline: event.target.value })} />
            <label>ELIGIBILITY NOTES (ONE PER LINE)</label>
            <textarea rows={3} value={(planDraft.eligibility || []).join('\n')} onChange={(event) => setPlanDraft({ ...planDraft, eligibility: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })} />
            <label>HIRING TRACKS (ONE PER LINE)</label>
            <textarea rows={2} value={(planDraft.tracks || []).join('\n')} onChange={(event) => setPlanDraft({ ...planDraft, tracks: event.target.value.split('\n').map((item) => item.trim()).filter(Boolean) })} />
            <label>INTERVIEW ROUNDS — EDIT THE DETAILS</label>
            {(planDraft.rounds || []).map((round, index) => <article className="round-item round-edit" key={round._id || index}>
              <span>ROUND {String(index + 1).padStart(2, '0')}</span>
              <input aria-label={`Round ${index + 1} name`} value={round.name || ''} onChange={(event) => updateRound(index, 'name', event.target.value)} />
              <textarea aria-label={`Round ${index + 1} description`} rows={2} value={round.description || ''} onChange={(event) => updateRound(index, 'description', event.target.value)} />
              <input aria-label={`Round ${index + 1} focus areas`} value={(round.focusAreas || []).join(', ')} onChange={(event) => updateRound(index, 'focusAreas', commaList(event.target.value))} placeholder="Focus areas, comma separated" />
              <div className="round-edit-meta"><input aria-label={`Round ${index + 1} estimated duration`} value={round.estimatedDuration || ''} onChange={(event) => updateRound(index, 'estimatedDuration', event.target.value)} placeholder="Estimated duration" /><select aria-label={`Round ${index + 1} practice type`} value={round.linkedPractice || 'study'} onChange={(event) => updateRound(index, 'linkedPractice', event.target.value)}><option value="interview">Interview</option><option value="defense">Project Defense</option><option value="behavioral">Behavioral</option><option value="coding">Coding</option><option value="study">Study</option></select></div>
              <Link className="practice-link" to={practiceHref(round.linkedPractice)}>Open {practiceLabel(round.linkedPractice)} ↗</Link>
            </article>)}
            <button className="primary-wide" disabled={busy} onClick={saveBlueprint}>{busy && busyAction === 'Saving changes…' ? <><span className="tool-spinner" /> Saving…</> : <>Save blueprint edits <b>↗</b></>}</button>

            <div className="planner-divider" />
            <label>PREP DATES & DAILY CAPACITY</label>
            <div className="date-fields"><div><small>Preparation starts</small><input type="date" value={start} onChange={(event) => setStart(event.target.value)} /></div><div><small>Plan ends</small><input type="date" value={end} onChange={(event) => setEnd(event.target.value)} /></div><div><small>Exam date (optional)</small><input type="date" value={examDate} onChange={(event) => setExamDate(event.target.value)} /></div><div><small>Interview date (optional)</small><input type="date" value={interviewDate} onChange={(event) => setInterviewDate(event.target.value)} /></div><div><small>Hours / day</small><input type="number" min="1" max="16" value={hours} onChange={(event) => setHours(event.target.value)} /></div></div>
            <label htmlFor="weak-areas">WEAK AREAS (COMMA SEPARATED)</label>
            <input id="weak-areas" value={weak} onChange={(event) => setWeak(event.target.value)} placeholder="DSA, SQL, project explanation…" />
            <button className="primary-wide" disabled={busy || !start || !end || Number(hours) < 1 || Number(hours) > 16} onClick={makeSchedule}>{busy && busyAction === 'Creating your schedule…' ? <><span className="tool-spinner" /> Creating plan…</> : <>Generate day-by-day plan <b>→</b></>}</button>
          </div>}

          {schedule && <div className="work-card schedule-card"><div className="card-index">YOUR ROADMAP / CHECK OFF AS YOU GO</div><h2>A little progress,<br />every day.</h2>{schedule.map((day) => <article className="schedule-day" key={day._id || day.date}><time>{new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' })}</time><h3>{day.focus}</h3>{day.tasks.map((task) => <div className="schedule-task-row" key={task._id}><label className={`task-check ${task.done ? 'done' : ''}`}><input type="checkbox" checked={Boolean(task.done)} onChange={() => toggleTask(day, task)} disabled={busy} /><span>{task.title}</span><small>{task.durationMinutes}m</small></label><Link className="practice-link" to={practiceHref(task.linkedPractice)}>{practiceLabel(task.linkedPractice)} ↗</Link></div>)}</article>)}</div>}
          {plan && <button className="text-action planner-reset" onClick={resetPlanner}>Analyze another company / role</button>}
        </section>
      )}

      <footer className="tools-footer"><span>PREPWISE AI</span><p>Made for the work behind the offer.</p><span>Build confidence, not scripts.</span></footer>
    </main>
  );
}
