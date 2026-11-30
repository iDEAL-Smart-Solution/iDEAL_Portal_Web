import { useState, type FormEvent } from 'react'
import axios from 'axios'
import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store'

export default function PasswordRecoveryPage({ reset = false }: { reset?: boolean }) {
  const { forgotPassword, resetPassword } = useAuthStore()
  const location = useLocation()
  const token = new URLSearchParams(location.search).get('token') || ''
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const domain = sessionStorage.getItem('SchoolDomain') || import.meta.env.VITE_SCHOOL_DOMAIN || window.location.hostname

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (reset && password !== confirm) { setMessage('Passwords do not match.'); return }
    setBusy(true); setMessage('')
    try {
      if (reset) { await resetPassword(token, password, domain); setMessage('Password updated. You can now sign in.') }
      else { await forgotPassword(email, domain); setMessage('If an eligible account exists, a reset link has been sent.') }
    } catch (error) {
      const apiMessage = axios.isAxiosError(error) ? error.response?.data?.message : undefined
      setMessage(typeof apiMessage === 'string' ? apiMessage : reset ? 'Unable to reset your password. The link may be invalid or expired.' : 'Unable to submit your request. Please try again.')
    }
    finally { setBusy(false) }
  }
  return <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div className="w-full max-w-md rounded-xl bg-white p-8 shadow">
      <h1 className="text-2xl font-bold">{reset ? 'Reset password' : 'Forgot password?'}</h1>
      <p className="mt-3 text-sm text-gray-600">{reset ? 'Enter a new password for your account.' : 'Enter your email address to receive a reset link.'}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {reset ? <><label className="block text-sm">New password<input className="mt-1 w-full rounded border p-3" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={e => setPassword(e.target.value)} /></label><label className="block text-sm">Confirm password<input className="mt-1 w-full rounded border p-3" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></label></> : <label className="block text-sm">Email<input className="mt-1 w-full rounded border p-3" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>}
        {message && <p role="status" className="text-sm">{message}</p>}
        <button disabled={busy || (reset && !token)} className="w-full rounded bg-primary-500 p-3 font-medium text-white disabled:opacity-50">{busy ? 'Please wait…' : reset ? 'Reset password' : 'Send reset link'}</button>
      </form>
      <Link className="mt-5 inline-block text-sm text-primary-600" to="/auth/login">Back to login</Link>
    </div>
  </main>
}
