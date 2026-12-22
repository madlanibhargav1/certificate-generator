import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="border-t border-line bg-black">
      <div className="flex flex-col items-center gap-3 px-4 py-10 text-center sm:flex-row sm:gap-5 sm:px-8 sm:text-left">
        <Logo className="h-10 w-10 shrink-0" />
        <div>
          <p className="text-sm font-bold text-white">Made with ❤️ by AWS Student Builder Group – SLTIET</p>
          <p className="mt-1 text-xs text-zinc-400">Shri Labhubhai Trivedi Institute of Engineering &amp; Technology, Rajkot</p>
          <p className="mt-3 text-xs uppercase tracking-widest text-sbg-green">Developed by Madlani Bhargav</p>
        </div>
      </div>
    </footer>
  )
}
