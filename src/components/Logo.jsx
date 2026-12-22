const COLORS = ['#ff4f8b', '#0a74ff', '#a855f7', '#6ee84f', '#ff6a00', '#0a74ff', '#ff4f8b', '#6ee84f', '#a855f7']

export default function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 30 30" className={className} role="img" aria-label="AWS SBG SLTIET">
      {COLORS.map((c, i) => (
        <rect key={i} x={(i % 3) * 10} y={Math.floor(i / 3) * 10} width="10" height="10" fill={c} />
      ))}
    </svg>
  )
}
