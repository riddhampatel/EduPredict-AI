import { useState, useRef, useEffect } from 'react'
import { register } from '../api'

export default function Register({ onRegister, showLogin }: { onRegister: (token: string) => void; showLogin?: () => void }) {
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
    if (!email || password.length < 8) {
      setError('Enter a valid email and a password of at least 8 characters')
      return
    }
    setLoading(true)
    try {
      const token = await register(email, password, 'admin')
      onRegister(token)
    } catch (err) {
      const e = err as { response?: { data?: { detail?: string } } }
      setError(e?.response?.data?.detail ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-6 rounded shadow" aria-labelledby="register-heading" role="form">
        <h2 id="register-heading" className="text-xl font-semibold mb-4">Create account</h2>
        {error ? <div id="register-error" role="alert" className="text-red-600 mb-2">{error}</div> : null}
        <label htmlFor="register-email" className="block mb-2">
          <span className="text-sm">Email</span>
          <input
            id="register-email"
            ref={emailRef}
            aria-describedby={error ? 'register-error' : undefined}
            type="email"
            required
            className="mt-1 block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </label>
        <label htmlFor="register-password" className="block mb-4">
          <span className="text-sm">Password</span>
          <input
            id="register-password"
            aria-describedby={error ? 'register-error' : undefined}
            required
            minLength={8}
            type="password"
            className="mt-1 block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </label>
        <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-3">
          <button disabled={loading} className="w-full sm:w-auto bg-brand-900 text-white px-4 py-2 rounded focus-visible:ring-4 focus-visible:ring-brand-200" type="submit">
            {loading ? 'Creating…' : 'Register'}
          </button>
          <div className="text-sm">
            <button type="button" onClick={showLogin} className="text-brand-100 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              Back to sign in
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
