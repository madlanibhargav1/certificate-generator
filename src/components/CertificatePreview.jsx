import { useEffect, useRef, useState } from 'react'
import { generateCertificatePdf, getTemplateBytes } from '../lib/certificate'
import { renderPdfPreview } from '../lib/preview'

/**
 * Live preview: renders the real generated PDF with PDF.js.
 * While `name` is empty (locked) it shows the untouched template, dimmed.
 */
export default function CertificatePreview({ name, locked, onError }) {
  const canvasRef = useRef(null)
  const frameRef = useRef(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    const run = async () => {
      try {
        const bytes = locked ? await getTemplateBytes() : await generateCertificatePdf(name)
        const width = frameRef.current?.clientWidth || 800
        await renderPdfPreview(bytes, canvasRef.current, width, () => cancelled)
        if (!cancelled) {
          setLoading(false)
          onError?.('')
        }
      } catch (err) {
        if (!cancelled) {
          setLoading(false)
          onError?.(err.message || 'Could not build the preview. Please try again.')
        }
      }
    }
    const timer = setTimeout(run, locked ? 0 : 220) // debounce typing
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [name, locked, onError])

  return (
    <div
      ref={frameRef}
      className="relative overflow-hidden border border-line bg-ink-panel"
      style={{ aspectRatio: '841.89 / 595.3' }}
    >
      <canvas
        ref={canvasRef}
        aria-label={locked ? 'Blank certificate template' : `Certificate preview for ${name}`}
        role="img"
        className={`h-full w-full transition duration-500 ${locked ? 'opacity-40 blur-[1px]' : 'opacity-100'}`}
      />
      {loading && (
        <div className="absolute inset-0 overflow-hidden bg-black/60" aria-hidden="true">
          <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      )}
      {locked && !loading && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
          <p className="border border-sbg-green bg-black px-4 py-2 text-xs text-sbg-green sm:text-sm">
            🔒 Enter your name above to personalise this certificate
          </p>
        </div>
      )}
    </div>
  )
}
