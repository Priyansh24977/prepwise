import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import '../auth.form.scss';

export default function Register() {
  const navigate = useNavigate();
  const { loading, handleSendOtp, handleRegisterWithOtp } = useAuth();
  const [step, setStep] = useState('details');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const sendCode = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (password.length < 8) return setError('Use a password with at least 8 characters.');
    const result = await handleSendOtp({ username: username.trim(), email: email.trim().toLowerCase() });
    if (result.success) {
      setStep('verify');
      setNotice(result.message || `A verification code was sent to ${email}.`);
    } else setError(result.message);
  };

  const verify = async (event) => {
    event.preventDefault();
    setError('');
    if (!/^\d{6}$/.test(otp)) return setError('Enter the 6-digit code from your email.');
    const result = await handleRegisterWithOtp({ username: username.trim(), email: email.trim().toLowerCase(), password, otp });
    if (result.success) navigate('/', { replace: true });
    else setError(result.message);
  };

  const resend = async () => {
    setError('');
    setNotice('');
    const result = await handleSendOtp({ username: username.trim(), email: email.trim().toLowerCase() });
    if (result.success) setNotice('A fresh verification code has been sent.');
    else setError(result.message);
  };

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Link to="/login" className="auth-brand">prepwise<span>.</span></Link>
        <div className="auth-aside-copy">
          <p className="auth-kicker">BUILD YOUR NEXT CHAPTER</p>
          <h1>Make the work<br /><em>count.</em></h1>
          <p>One workspace for interview strategy, project defense, and a preparation plan that moves with you.</p>
        </div>
        <div className="auth-aside-foot"><span>THOUGHTFUL PRACTICE</span><span>REAL PROGRESS</span></div>
      </section>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-mobile-brand">prepwise<span>.</span></div>
          <p className="auth-kicker">{step === 'details' ? 'START HERE' : 'ONE LAST STEP'}</p>
          <h2>{step === 'details' ? 'Create your account' : 'Check your inbox'}</h2>
          <p className="auth-subtitle">{step === 'details' ? 'Set up your personal preparation workspace.' : `Enter the 6-digit code sent to ${email}. It expires in five minutes.`}</p>
          {error && <div className="auth-alert auth-alert--error" role="alert">{error}</div>}
          {notice && <div className="auth-alert auth-alert--notice" role="status">{notice}</div>}

          {step === 'details' ? (
            <form onSubmit={sendCode} className="auth-form">
              <label>Your name<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" minLength={2} maxLength={40} placeholder="How should we call you?" required /></label>
              <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required /></label>
              <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required /></label>
              <button className="auth-submit" type="submit" disabled={loading}>{loading ? <><span className="auth-spinner" /> Sending code…</> : <>Send verification code <span>↗</span></>}</button>
            </form>
          ) : (
            <form onSubmit={verify} className="auth-form">
              <label>Verification code<input className="auth-otp" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} placeholder="000000" required /></label>
              <button className="auth-submit" type="submit" disabled={loading || otp.length !== 6}>{loading ? <><span className="auth-spinner" /> Verifying…</> : <>Verify and create account <span>↗</span></>}</button>
              <button className="auth-quiet-button" type="button" onClick={resend} disabled={loading}>Resend code</button>
              <button className="auth-quiet-button" type="button" onClick={() => { setStep('details'); setOtp(''); setError(''); setNotice(''); }}>Edit account details</button>
            </form>
          )}
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-legal">Your email is used for account verification and essential account messages.</p>
        </div>
      </section>
    </main>
  );
}
