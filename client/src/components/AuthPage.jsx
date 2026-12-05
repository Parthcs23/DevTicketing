import { CircleDot, Ticket } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'

export default function AuthPage({
  mode,
  setMode,
  loginPortal,
  setLoginPortal,
  theme,
  setTheme,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  error,
  clearError,
  onSubmit,
}) {
  const isSignup = mode === 'signup'
  const isAdminLogin = loginPortal === 'admin' && !isSignup

  return (
    <main className="auth-page">
      <section className="auth-card">
        <ThemeToggle
          className="auth-theme-toggle"
          theme={theme}
          setTheme={setTheme}
        />

        <div className="brand">
          <span className="brand-mark">
            <Ticket size={18} />
          </span>
          <span>devticket</span>
        </div>

        <p className="eyebrow">YOUR SUPPORT DESK</p>
        <h1>
          {isSignup
            ? 'Create your account'
            : isAdminLogin
              ? 'Admin sign in'
              : 'Welcome back'}
        </h1>
        <p className="auth-copy">
          {isSignup
            ? 'A simple place to keep track of support requests.'
            : isAdminLogin
              ? 'Sign in to manage tickets across the workspace.'
              : 'Sign in to pick up where you left off.'}
        </p>

        <form onSubmit={onSubmit} className="auth-form">
          {isSignup && (
            <label>
              Full name
              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              minLength="6"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="At least 6 characters"
            />
          </label>

          {error && <div className="notice">{error}</div>}

          <button className="primary full" type="submit">
            {isSignup
              ? 'Create account'
              : isAdminLogin
                ? 'Admin sign in'
                : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? (
            <>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setMode('login')
                  setLoginPortal('user')
                  clearError()
                }}
              >
                Sign in
              </button>
            </>
          ) : isAdminLogin ? (
            <>
              Administrator?{' '}
              <button onClick={() => { setLoginPortal('user'); clearError() }}>
                User login
              </button>
            </>
          ) : (
            <>
              New to DevTicket?{' '}
              <button onClick={() => { setMode('signup'); clearError() }}>
                Create an account
              </button>
              <span> · </span>
              <button onClick={() => { setLoginPortal('admin'); clearError() }}>
                Admin login
              </button>
            </>
          )}
        </p>

        <p className="auth-foot">A small, straightforward ticket tracker.</p>
      </section>

      <div className="auth-side">
        <div className="side-note">
          <span className="dot" /> Help requests, in one place
        </div>
        <h2>
          Keep the little
          <br />
          things moving.
        </h2>
        <p>Track a request from the first message to the fix.</p>
        <div className="mini-ticket">
          <div className="mini-icon">
            <CircleDot size={17} />
          </div>
          <div>
            <strong>Login page loads slowly</strong>
            <span>DEV-024 · Updated just now</span>
          </div>
          <span className="pill status-progress">In progress</span>
        </div>
      </div>
    </main>
  )
}
