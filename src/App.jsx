import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Stepper from './components/Stepper'
import NameForm from './components/NameForm'
import CertificatePreview from './components/CertificatePreview'
import HowItWorks from './components/HowItWorks'
import Footer from './components/Footer'
import Tiles from './components/Tiles'
import Toast from './components/Toast'
import Spinner from './components/Spinner'
import { certificateFileName, validateName } from './lib/name'
import { configureCertificate, downloadPdf, generateCertificatePdf } from './lib/certificate'
import { EMAIL_RE, claimedName, hashEmail, loadEvent, markClaimed, normalizeEmail } from './lib/event'
import { claim, isClaimed, loadBackend } from './lib/claims'

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export default function App() {
  const [raw, setRaw] = useState('')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [ev, setEv] = useState(null) // { event, hashes } once loaded
  const [claimId, setClaimId] = useState('')
  const [boot, setBoot] = useState('loading')
  const [attempted, setAttempted] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [toast, setToast] = useState(false)
  const [actionError, setActionError] = useState('')
  const [previewError, setPreviewError] = useState('')
  const previewRef = useRef(null)

  useEffect(() => {
    loadEvent()
      .then((d) => { configureCertificate(d.event); setEv(d); setBoot('ready') })
      .catch((e) => { setBoot('error'); setActionError(e.message) })
  }, [])

  const result = useMemo(() => validateName(raw), [raw])

  // friendly errors: after the first submit always, before that only for clearly bad input
  const showFieldError = !result.valid && (attempted || ['chars', 'long'].includes(result.code))
  const fieldError = showFieldError ? result.error : boot === 'error' ? '' : actionError

  const previewLocked = !(generated && result.valid)
  const done = downloaded ? 3 : generated ? 2 : 0
  const current = downloaded ? 3 : generated ? 3 : 1

  const handleChange = (v) => {
    setRaw(v)
    setActionError('')
  }
  const handleEmail = (v) => { setEmail(v); setEmailError(''); setActionError('') }

  const handleGenerate = async (e) => {
    e.preventDefault()
    setAttempted(true)
    setActionError('')
    setEmailError('')
    const em = normalizeEmail(email)
    let bad = false
    if (!em) { setEmailError('Please enter the email you registered with.'); bad = true }
    else if (!EMAIL_RE.test(em)) { setEmailError('That email does not look right. Please check it.'); bad = true }
    if (!result.valid || bad || !ev) return
    setGenerating(true)
    try {
      const h = await hashEmail(em, ev.event.salt)
      if (!ev.hashes.has(h)) {
        await wait(400)
        setEmailError('This email is not on the list for this event. Please use the email you registered with.')
        return
      }
      const cid = await hashEmail(em, ev.event.salt, 'claim')
      if (ev.event.oneCertificatePerEmail) {
        // same browser + same name = re-download allowed (lost file); anyone else is blocked
        const sameDevice = claimedName(ev.event.eventId, cid) === result.name
        const cfg = await loadBackend()
        const taken = cfg ? await isClaimed(cfg, ev.event.eventId, cid) : claimedName(ev.event.eventId, cid) !== null
        if (taken && !sameDevice) {
          setEmailError('A certificate has already been generated for this email. Each email can get only one certificate.')
          return
        }
      }
      setClaimId(cid)
      await Promise.all([generateCertificatePdf(result.name), wait(500)]) // surfaces "too long to fit" errors early
      setGenerated(true)
    } catch (err) {
      setActionError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  useEffect(() => {
    if (generated) {
      const t = setTimeout(() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
      return () => clearTimeout(t)
    }
  }, [generated])

  const handleDownload = async () => {
    if (!result.valid) return
    setDownloading(true)
    setActionError('')
    try {
      const [bytes] = await Promise.all([generateCertificatePdf(result.name), wait(600)])
      if (ev.event.oneCertificatePerEmail) {
        const cfg = await loadBackend()
        if (cfg && claimedName(ev.event.eventId, claimId) !== result.name) {
          // atomic: only the first request for this email wins, even from two devices at once
          if ((await claim(cfg, ev.event.eventId, claimId)) === 'exists') {
            setEmailError('A certificate has already been generated for this email. Each email can get only one certificate.')
            setGenerated(false)
            return
          }
        }
        markClaimed(ev.event.eventId, claimId, result.name)
      }
      downloadPdf(bytes, certificateFileName(result.name))
      setDownloaded(true)
      setToast(true)
    } catch (err) {
      setActionError(err.message || 'We could not create your PDF. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const closeToast = useCallback(() => setToast(false), [])

  return (
    <div id="top" className="relative min-h-screen overflow-x-hidden bg-black">
      <Navbar />

      <main>
        {/* HERO */}
        <section className="grid border-b border-line lg:grid-cols-2">
          <div className="flex flex-col justify-between border-line lg:border-r">
            <div className="px-5 pb-12 pt-12 sm:px-10 sm:pt-16 lg:px-14 lg:pt-20">
              <p className="animate-fade-up text-sm uppercase tracking-[.15em] text-zinc-300">Certificate Generator</p>
              <h1 className="mt-6 animate-fade-up text-4xl font-bold leading-tight text-white [animation-delay:.1s] sm:text-5xl xl:text-6xl">
                Your Achievement Deserves <span className="text-sbg-green">Recognition!</span>
              </h1>
              <p className="mt-6 max-w-xl animate-fade-up text-base text-zinc-300 [animation-delay:.2s] sm:text-lg">
                Generate and download your AWS SBG SLTIET Event Participation Certificate.
              </p>
              {ev?.event.title && <p className="mt-4 text-xs uppercase tracking-widest text-zinc-400">{ev.event.title}</p>}
            </div>
            <div className="border-t border-line">
              <span className="inline-block bg-sbg-green px-6 py-4 text-base font-medium text-black">SLTIET</span>
            </div>
          </div>
          <div className="flex items-center justify-center border-t border-line p-6 sm:p-10 lg:border-t-0">
            <Tiles className="w-full max-w-lg" />
          </div>
        </section>

        {/* GENERATOR */}
        <section id="generator" className="scroll-mt-16 border-b border-line px-4 py-10 sm:px-8 sm:py-14">
          <div className="mx-auto max-w-4xl animate-fade-up border border-line bg-black p-5 [animation-delay:.3s] sm:p-8">
            <Stepper current={current} done={done} />
            <div className="my-6 h-px bg-line" />

            {boot === 'error' ? (
              <p role="alert" className="border border-sbg-pink bg-sbg-pink/10 p-4 text-sm text-sbg-pink">⚠️ {actionError}</p>
            ) : (
              <NameForm name={raw} email={email} onName={handleChange} onEmail={handleEmail} onSubmit={handleGenerate}
                nameError={fieldError} emailError={emailError} busy={generating || boot === 'loading'} locked={downloaded} />
            )}

            <div ref={previewRef} className="mt-8 scroll-mt-24">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-[.2em] text-sbg-blue">Step 2 · Preview</h2>
                {!previewLocked && <span className="text-xs text-zinc-400">Updates live as you edit your name</span>}
              </div>
              <CertificatePreview name={result.valid ? result.name : ''} locked={previewLocked} onError={setPreviewError} />
              {previewError && <p role="alert" className="mt-3 text-sm text-sbg-pink">⚠️ {previewError}</p>}
            </div>

            <div className="mt-8">
              <h2 className="mb-3 text-xs uppercase tracking-[.2em] text-sbg-purple">Step 3 · Download</h2>
              <button
                type="button"
                onClick={handleDownload}
                disabled={previewLocked || downloading}
                className="flex w-full items-center justify-center gap-3 bg-sbg-green px-6 py-4 text-lg font-bold text-black transition hover:-translate-y-0.5 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sbg-green focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-ink-soft disabled:text-zinc-500"
              >
                {downloading ? <Spinner className="h-6 w-6" /> : <span aria-hidden="true">⬇</span>}
                {downloading ? 'Preparing your PDF…' : 'Download Certificate'}
              </button>
              {previewLocked && <p className="mt-2 text-center text-xs text-zinc-400">Complete step 1 to unlock your download.</p>}
              {!previewLocked && (
                <p className="mt-2 text-center text-xs text-zinc-400">
                  Saves as <span className="text-zinc-300">{certificateFileName(result.name)}</span>
                </p>
              )}
              {downloaded && (
                <div role="status" className="mt-5 animate-fade-up border border-sbg-green bg-sbg-green/10 p-5 text-center">
                  <p className="text-lg font-bold text-white">Congratulations! Your certificate is ready. 🎉</p>
                  <p className="mt-1 text-sm text-zinc-300">Check your Downloads folder for your PDF.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        <HowItWorks />
      </main>

      <Footer />
      <Toast show={toast} onClose={closeToast}>
        <p className="font-semibold text-white">Congratulations! Your certificate is ready. 🎉</p>
        <p className="mt-0.5 text-zinc-400">Your download has started.</p>
      </Toast>
    </div>
  )
}
