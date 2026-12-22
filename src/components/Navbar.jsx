import Logo from './Logo'

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-black/90 backdrop-blur-md">
      <nav className="flex items-center justify-between px-4 py-3 sm:px-8" aria-label="Main">
        <a href="#top" className="flex items-center gap-3">
          <Logo />
          <span className="leading-tight">
            <span className="block text-sm font-bold uppercase tracking-wider text-white">AWS SBG SLTIET</span>
            <span className="hidden text-[11px] text-zinc-400 sm:block">Student Builder Group</span>
          </span>
        </a>
        <div className="flex items-center gap-1 text-sm sm:gap-3">
          <a href="#how" className="px-3 py-2 text-zinc-300 transition hover:text-sbg-green">
            How it works
          </a>
          <a
            href="#generator"
            className="bg-sbg-green px-3.5 py-2 font-bold text-black transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sbg-green focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            Get certificate
          </a>
        </div>
      </nav>
    </header>
  )
}
