import { MAX_NAME_LENGTH } from '../lib/name'
import Spinner from './Spinner'

const base = 'w-full border bg-ink-panel px-4 py-3.5 text-base text-white placeholder-zinc-500 outline-none transition focus:ring-2 disabled:opacity-60'
const ok = 'border-line focus:border-sbg-green focus:ring-sbg-green/30'
const bad = 'border-sbg-pink focus:ring-sbg-pink/40'

export default function NameForm({ name, email, onName, onEmail, onSubmit, nameError, emailError, busy, locked }) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="student-email" className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-zinc-300">
          Registered email <span className="text-sbg-pink">*</span>
        </label>
        <input id="student-email" type="email" inputMode="email" autoComplete="email" spellCheck={false} disabled={locked}
          value={email} onChange={(e) => onEmail(e.target.value)} placeholder="Enter the email you registered with"
          aria-invalid={Boolean(emailError)} className={`${base} ${emailError ? bad : ok}`} />
        {emailError && <p role="alert" className="mt-1.5 text-sm text-sbg-pink">⚠️ {emailError}</p>}
      </div>
      <div>
        <label htmlFor="student-name" className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-zinc-300">
          Student name <span className="text-sbg-pink">*</span>
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="student-name" type="text" autoComplete="name" autoCapitalize="words" spellCheck={false} disabled={locked}
            maxLength={MAX_NAME_LENGTH + 20} value={name} onChange={(e) => onName(e.target.value)} placeholder="Enter Your Full Name"
            aria-invalid={Boolean(nameError)} aria-describedby="name-help" className={`${base} ${nameError ? bad : ok}`} />
          <button type="submit" disabled={busy || locked}
            className="inline-flex shrink-0 items-center justify-center gap-2 bg-sbg-green px-6 py-3.5 font-bold text-black transition hover:-translate-y-0.5 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sbg-green focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <Spinner /> : null}{busy ? 'Checking…' : 'Generate Certificate'}
          </button>
        </div>
        {nameError && <p role="alert" className="mt-1.5 text-sm text-sbg-pink">⚠️ {nameError}</p>}
      </div>
      <p id="name-help" className="text-xs text-zinc-400">
        Use the same email you registered with. Type your name exactly as you want it printed.
      </p>
    </form>
  )
}
