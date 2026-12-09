import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import '../auth.form.scss';

export default function Login() {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const result = await handleLogin({ email: email.trim().toLowerCase(), password });
    if (result.success) navigate('/', { replace: true });
    else setError(result.message);
  };

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link to="/login" className="auth-brand">prepwise<span>.</span></Link>
        <div className="auth-aside-copy">
          <p className="auth-kicker">PREPARE WITH INTENTION</p>
          <h1>Good interviews<br /><em>aren't accidents.</em></h1>
          <p>Understand your strengths, defend the work you've built, and walk into every round with a clearer plan.</p>
        </div>
        <div className="auth-aside-foot"><span>01 / PRACTICE</span><span>02 / REFINE</span><span>03 / SHOW UP</span></div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand">prepwise<span>.</span></div>
          <p className="auth-kicker">WELCOME BACK</p>
          <h2>Sign in to your workspace</h2>
          <p className="auth-subtitle">Pick up where your preparation left off.</p>
          {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            <label>Email address<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
            <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required /></label>
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" /> Signing in…</> : <>Sign in <span>↗</span></>}</button>
          </form>
          <p className="auth-switch">New to PrepWise? <Link to="/register">Create an account</Link></p>
          <p className="auth-legal">By continuing, you agree to use PrepWise responsibly and keep your account credentials private.</p>
        </div>
      </section>
    </main>
  );
}
