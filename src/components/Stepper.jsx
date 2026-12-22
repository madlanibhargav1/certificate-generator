const STEPS = ['Enter Your Full Name', 'Preview Your Certificate', 'Download Your Certificate']
const ACCENT = ['border-sbg-pink text-sbg-pink', 'border-sbg-blue text-sbg-blue', 'border-sbg-purple text-sbg-purple']

/** current: 1..3, done: number of completed steps */
export default function Stepper({ current, done }) {
  return (
    <ol className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Progress">
      {STEPS.map((label, i) => {
        const n = i + 1
        const isDone = n <= done
        const isCurrent = n === current && !isDone
        return (
          <li key={label} className="flex flex-col items-center gap-2 text-center sm:flex-row sm:text-left" aria-current={isCurrent ? 'step' : undefined}>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center border text-sm font-bold transition-all duration-500 ${
                isDone
                  ? 'border-sbg-green bg-sbg-green text-black'
                  : isCurrent
                    ? `${ACCENT[i]} bg-black`
                    : 'border-line text-zinc-500'
              }`}
            >
              {isDone ? '✓' : n}
            </span>
            <span className={`text-[11px] font-medium leading-tight sm:text-sm ${isDone || isCurrent ? 'text-white' : 'text-zinc-500'}`}>
              <span className="hidden text-sbg-green sm:block sm:text-[11px] sm:uppercase sm:tracking-widest">Step {n}</span>
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
