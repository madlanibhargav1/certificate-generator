import * as pdfjsLib from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

/**
 * Renders page 1 of a PDF onto `canvas` using PDF.js, so the preview is the real PDF,
 * not a mock-up. Draws off-screen first, then swaps in one go (no flicker while typing).
 */
export async function renderPdfPreview(bytes, canvas, cssWidth, isCancelled = () => false) {
  const task = pdfjsLib.getDocument({ data: bytes.slice() })
  const doc = await task.promise
  try {
    const page = await doc.getPage(1)
    const base = page.getViewport({ scale: 1 })
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const viewport = page.getViewport({ scale: (cssWidth / base.width) * dpr })

    const off = document.createElement('canvas')
    off.width = Math.floor(viewport.width)
    off.height = Math.floor(viewport.height)
    await page.render({ canvas: off, canvasContext: off.getContext('2d'), viewport }).promise
    if (isCancelled()) return

    canvas.width = off.width
    canvas.height = off.height
    canvas.getContext('2d').drawImage(off, 0, 0)
  } finally {
    task.destroy()
  }
}
