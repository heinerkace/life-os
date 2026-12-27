import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

type Mode = 'signin' | 'signup' | 'reset'

export default function AuthPage() {
  const { signIn, signUp, resetPassword } = useAuth()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password)
        if (error) setError(error.message)
      } else if (mode === 'signup') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters')
          setLoading(false)
          return
        }
        const { error } = await signUp(email, password, fullName)
        if (error) setError(error.message)
        else setMessage('Check your email to confirm your account, then sign in.')
      } else {
        const { error } = await resetPassword(email)
        if (error) setError(error.message)
        else setMessage('Password reset email sent. Check your inbox.')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-[var(--color-accent)] tracking-tight">
            Life OS
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            Your personal command center
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="fullName">
                  Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                />
              </div>
            )}

            {error && (
              <p className="text-sm text-[var(--color-danger)] bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
            {message && (
              <p className="text-sm text-[var(--color-success)] bg-[var(--color-success-soft)] px-3 py-2 rounded-lg">
                {message}
              </p>
            )}

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading
                ? 'Please wait…'
                : mode === 'signin'
                  ? 'Sign in'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-[var(--color-text-muted)] space-y-1">
            {mode === 'signin' && (
              <>
                <button
                  type="button"
                  className="text-[var(--color-accent)] hover:underline"
                  onClick={() => {
                    setMode('signup')
                    setError('')
                    setMessage('')
                  }}
                >
                  Create an account
                </button>
                <div>
                  <button
                    type="button"
                    className="text-[var(--color-text-subtle)] hover:underline"
                    onClick={() => {
                      setMode('reset')
                      setError('')
                      setMessage('')
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
              </>
            )}
            {mode !== 'signin' && (
              <button
                type="button"
                className="text-[var(--color-accent)] hover:underline"
                onClick={() => {
                  setMode('signin')
                  setError('')
                  setMessage('')
                }}
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
