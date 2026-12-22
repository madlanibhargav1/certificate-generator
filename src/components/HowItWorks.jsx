const ITEMS = [
  { n: '01', title: 'Enter Your Full Name', text: 'Type your name the way you want it printed, then press “Generate Certificate”.', bg: 'bg-sbg-pink' },
  { n: '02', title: 'Preview Your Certificate', text: 'See your personalised certificate instantly. Change the name and the preview updates live.', bg: 'bg-sbg-blue' },
  { n: '03', title: 'Download Your Certificate', text: 'Click “Download Certificate” and your PDF saves straight to your device. No sign-up needed.', bg: 'bg-sbg-purple' },
]
const TIPS = [
  'Use your full name with correct spelling – the certificate is generated exactly as typed.',
  'Everything happens in your browser. Your name is never uploaded or stored.',
  'Can’t find the file on your phone? Check your Downloads folder or the browser’s download list.',
]

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-16 px-4 py-16 sm:px-8">
      <p className="text-xs uppercase tracking-[.25em] text-sbg-green">How it works</p>
      <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Three simple steps. Under a minute.</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ITEMS.map((it) => (
          <div key={it.n} className={`group ${it.bg} p-6 text-black transition hover:-translate-y-1`}>
            <span className="text-4xl font-extrabold">{it.n}</span>
            <h3 className="mt-3 text-lg font-bold">{it.title}</h3>
            <p className="mt-2 text-sm leading-relaxed">{it.text}</p>
          </div>
        ))}
      </div>
      <ul className="mt-8 space-y-2 border border-line p-6 text-sm text-zinc-400">
        {TIPS.map((t) => (
          <li key={t} className="flex gap-3"><span className="text-sbg-green">▸</span>{t}</li>
        ))}
      </ul>
    </section>
  )
}
