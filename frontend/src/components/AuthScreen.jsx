import { useState } from 'react';

function AuthScreen({ busy, error, onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    setMode(nextMode);
    setLocalError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setLocalError('');

    if (!email.trim() || !password) {
      setLocalError('Please fill in your email and password.');
      return;
    }

    if (isRegister) {
      if (name.trim().length < 2) {
        setLocalError('Please enter your name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setLocalError('Password must be at least 8 characters.');
        return;
      }
      onRegister({ name: name.trim(), email: email.trim(), password });
      return;
    }

    onLogin({ email: email.trim(), password });
  }

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div>
          <div className="logo">StudyMate</div>
          <p className="tagline">Plan smarter, study better, live better.</p>
          <ul className="auth-features">
            <li>Keep every task in one place</li>
            <li>Track what is done and what is left</li>
            <li>Your session stays secure with cookies</li>
          </ul>
        </div>
        <p className="auth-footnote">Your student life, organized in one place.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication">
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab${!isRegister ? ' is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab${isRegister ? ' is-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create account
            </button>
          </div>

          <h1>{isRegister ? 'Join StudyMate' : 'Welcome back'}</h1>
          <p className="auth-subtitle">
            {isRegister
              ? 'Create your student account and start planning.'
              : 'Log in to find your tasks and keep your day on track.'}
          </p>

          {(localError || error) && (
            <div className="alert error" role="alert">
              <span>{localError || error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <label className="field">
                <span>Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                  maxLength={80}
                  disabled={busy}
                />
              </label>
            )}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                disabled={busy}
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
                maxLength={128}
                disabled={busy}
              />
            </label>

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy
                ? isRegister
                  ? 'Creating account…'
                  : 'Signing in…'
                : isRegister
                  ? 'Create account'
                  : 'Log in'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

export default AuthScreen;
