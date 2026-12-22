import { useEffect } from 'react'

export default function Toast({ show, onClose, children }) {
  useEffect(() => {
    if (!show) return
    const t = setTimeout(onClose, 6000)
    return () => clearTimeout(t)
  }, [show, onClose])
  if (!show) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex max-w-md animate-toast-in items-start gap-3 border border-sbg-green bg-black px-5 py-4 shadow-2xl shadow-black"
      >
        <span className="text-2xl" aria-hidden="true">✅</span>
        <div className="text-sm text-zinc-200">{children}</div>
        <button onClick={onClose} className="-mr-1 ml-2 p-1 text-zinc-400 hover:text-white" aria-label="Dismiss notification">✕</button>
      </div>
    </div>
  )
}
