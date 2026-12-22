import { PDFArray, PDFDocument, PDFName, PDFRawStream, decodePDFRawStream, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'

const BASE = import.meta.env.BASE_URL
let TEMPLATE_URL = `${BASE}certificate-template.pdf`
let placeholderFontSize = 22
// Same typeface the template uses (Carlito, SIL OFL), pre-subset to Latin (A–Z, accents) to stay small.
const FONT_URL = `${BASE}fonts/Carlito-Latin.ttf`

// Where the original "[STUDENT NAME]" sat, in PDF points (page is 841.89 x 595.30).
// The template draws it as live text: 22pt Carlito, white, baseline y=220.403.
// We centre the name on the same cell as "Proudly present to" and the signature line.
let NAME = {
  centerX: 620.4,
  baselineY: 220.403,
  fontSize: 22,
  minFontSize: 13, // long names shrink down to this, never overlap the cell edges
  maxWidth: 330,
  color: rgb(1, 1, 1),
}

/** Called once with event.json so a new template/layout needs no code change. */
export function configureCertificate(event) {
  TEMPLATE_URL = `${BASE}certificate-template.pdf?v=${event.eventId}`
  placeholderFontSize = event.placeholderFontSize ?? 22
  NAME = { ...NAME, ...(event.layout || {}) }
}

const cache = {}
async function loadBytes(url) {
  if (!cache[url]) {
    cache[url] = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${url} (${r.status})`)
      return r.arrayBuffer()
    })
  }
  return new Uint8Array(await cache[url])
}

/** Remove the template's placeholder text object (the BT…ET block drawn with 22pt text). */
function removePlaceholder(pdfDoc, page) {
  const contents = page.node.Contents()
  const refs = contents instanceof PDFArray ? contents.asArray() : [page.node.get(PDFName.of('Contents'))]
  const decoder = new TextDecoder('latin1')
  let removed = 0

  const newRefs = refs.map((ref) => {
    const stream = pdfDoc.context.lookup(ref)
    if (!stream || !stream.contents) return ref
    const bytes = stream instanceof PDFRawStream ? decodePDFRawStream(stream).decode() : stream.contents
    const source = decoder.decode(bytes)
    const pattern = /BT\s[^]*?\sET(?=\s)/g
    const patched = source.replace(pattern, (block) => {
      if (new RegExp(`/F\\d+\\s+${placeholderFontSize}(\\.0+)?\\s+Tf`).test(block)) {
        removed += 1
        return ''
      }
      return block
    })
    if (patched === source) return ref
    const out = new Uint8Array(patched.length)
    for (let i = 0; i < patched.length; i++) out[i] = patched.charCodeAt(i) & 0xff
    return pdfDoc.context.register(pdfDoc.context.flateStream(out))
  })

  // removed === 0 is fine: a template with an empty name area simply gets the name drawn on it.
  page.node.set(PDFName.of('Contents'), pdfDoc.context.obj(newRefs))
}

/**
 * Builds the personalised certificate PDF entirely in the browser.
 * The original template page (background, logos, signature, text) is kept as-is;
 * only the placeholder text is swapped for the student's name.
 * @param {string} name already validated + normalised
 * @returns {Promise<Uint8Array>}
 */
export async function generateCertificatePdf(name) {
  const [templateBytes, fontBytes] = await Promise.all([loadBytes(TEMPLATE_URL), loadBytes(FONT_URL)])
  const pdfDoc = await PDFDocument.load(templateBytes)
  pdfDoc.registerFontkit(fontkit)
  // subset:false on purpose: pdf-lib's runtime subsetter drops glyphs for this font. The file is already small.
  const font = await pdfDoc.embedFont(fontBytes, { subset: false })

  const missing = [...name].find((ch) => !font.getCharacterSet().includes(ch.codePointAt(0)))
  if (missing) throw new Error(`The character "${missing}" can't be printed on the certificate.`)

  let size = NAME.fontSize
  while (size > NAME.minFontSize && font.widthOfTextAtSize(name, size) > NAME.maxWidth) size -= 0.5
  const width = font.widthOfTextAtSize(name, size)
  if (width > NAME.maxWidth) throw new Error('That name is too long to fit on the certificate.')

  const page = pdfDoc.getPage(0)
  removePlaceholder(pdfDoc, page)

  // keep the name visually centred on the same line when the font shrinks
  const y = NAME.baselineY + (NAME.fontSize - size) * 0.35
  page.drawText(name, { x: NAME.centerX - width / 2, y, size, font, color: NAME.color })

  pdfDoc.setTitle(`AWS SBG SLTIET Certificate – ${name}`)
  pdfDoc.setAuthor('AWS Student Builder Group – SLTIET')
  pdfDoc.setSubject('Event Participation Certificate')
  pdfDoc.setProducer('AWS SBG SLTIET Certificate Generator')
  return pdfDoc.save()
}

/** The untouched template, used for the "locked" preview before a name is entered. */
export async function getTemplateBytes() {
  return loadBytes(TEMPLATE_URL)
}

export function downloadPdf(bytes, fileName) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
