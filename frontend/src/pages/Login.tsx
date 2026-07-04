import { useState, useRef, useEffect } from 'react'
import { login } from '../api'

export default function Login({ onLogin, showRegister }: { onLogin: (token: string) => void; showRegister?: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const emailRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    emailRef.current?.focus()
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!email || !password) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    try {
      const token = await login(email, password)
      onLogin(token)
    } catch (err) {
      const e = err as { response?: { data?: { detail?: string } } }
      setError(e?.response?.data?.detail ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-6 rounded shadow" aria-labelledby="login-heading" role="form">
        <h2 id="login-heading" className="text-xl font-semibold mb-4">Sign in</h2>
        {error ? <div id="login-error" role="alert" className="text-red-600 mb-2">{error}</div> : null}
        <label htmlFor="login-email" className="block mb-2">
          <span className="text-sm">Email</span>
          <input
            id="login-email"
            ref={emailRef}
            aria-describedby={error ? 'login-error' : undefined}
            type="email"
            required
            className="mt-1 block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>
        <label htmlFor="login-password" className="block mb-4">
          <span className="text-sm">Password</span>
          <input
            id="login-password"
            aria-describedby={error ? 'login-error' : undefined}
            required
            type="password"
            className="mt-1 block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </label>
        <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-3">
          <button disabled={loading} className="w-full sm:w-auto bg-brand-900 text-white px-4 py-2 rounded focus-visible:ring-4 focus-visible:ring-brand-200" type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
          <div className="text-sm">
            <button type="button" onClick={showRegister} className="text-brand-100 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              Create an account
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
