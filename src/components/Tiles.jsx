// Decorative tile pattern (purely visual). Each tile is 75x75; shapes are drawn in black on a colour.
const C = { pink: '#ff4f8b', blue: '#0a74ff', purple: '#a855f7', green: '#6ee84f', orange: '#ff6a00' }
const K = '#000'

const SHAPES = {
  fourDots: () => (<><circle cx="37.5" cy="37.5" r="15" fill={K} /><circle cx="17" cy="17" r="8" fill={K} /><circle cx="58" cy="17" r="8" fill={K} /><circle cx="17" cy="58" r="8" fill={K} /><circle cx="58" cy="58" r="8" fill={K} /></>),
  dumbbell: () => (<><circle cx="27" cy="27" r="11" fill={K} /><circle cx="48" cy="48" r="11" fill={K} /><path d="M27 27L48 48" stroke={K} strokeWidth="12" /></>),
  half: () => <path d="M42 17A21 21 0 0 0 42 58Z" fill={K} />,
  star: () => <path d="M37.5 8Q37.5 37.5 67 37.5Q37.5 37.5 37.5 67Q37.5 37.5 8 37.5Q37.5 37.5 37.5 8Z" fill={K} />,
  diamond: (bg) => (<><circle cx="24" cy="24" r="16" fill={K} /><circle cx="51" cy="24" r="16" fill={K} /><circle cx="24" cy="51" r="16" fill={K} /><circle cx="51" cy="51" r="16" fill={K} /><rect x="27" y="27" width="21" height="21" transform="rotate(45 37.5 37.5)" fill={bg} /></>),
  arc: () => <path d="M18 57A39 39 0 0 1 57 18L57 33A24 24 0 0 0 33 57Z" fill={K} />,
  pills: () => (<><rect x="14" y="20" width="47" height="14" rx="7" fill={K} /><rect x="14" y="42" width="47" height="14" rx="7" fill={K} /><circle cx="37.5" cy="37.5" r="7" fill={K} /></>),
  three: () => (<><circle cx="37.5" cy="24" r="12" fill={K} /><circle cx="24" cy="49" r="12" fill={K} /><circle cx="51" cy="49" r="12" fill={K} /></>),
  slash: () => (<><path d="M14 30Q30 28 40 14" stroke={K} strokeWidth="8" fill="none" /><path d="M20 62Q48 54 60 26" stroke={K} strokeWidth="8" fill="none" /></>),
  dd: () => (<><path d="M33 17A21 21 0 0 0 33 58Z" fill={K} /><path d="M42 17A21 21 0 0 1 42 58Z" fill={K} /></>),
  flower: (bg) => (<><circle cx="24" cy="24" r="15" fill={K} /><circle cx="51" cy="24" r="15" fill={K} /><circle cx="24" cy="51" r="15" fill={K} /><circle cx="51" cy="51" r="15" fill={K} /><rect x="22" y="22" width="31" height="31" fill={K} /><circle cx="37.5" cy="37.5" r="9" fill={bg} /></>),
  ring: () => (<><circle cx="37.5" cy="37.5" r="12" fill={K} />{[[18, 18], [57, 18], [18, 57], [57, 57], [37.5, 12], [37.5, 63], [12, 37.5], [63, 37.5]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="5" fill={K} />)}</>),
  dot: () => <circle cx="37.5" cy="37.5" r="18" fill={K} />,
}

// [col, row, colour, shape]
const TILES = [
  [3, 0, 'pink', 'fourDots'], [7, 0, 'green', 'dumbbell'],
  [4, 1, 'blue', 'half'], [6, 1, 'purple', 'star'],
  [1, 2, 'blue', 'diamond'], [3, 2, 'purple', 'arc'], [5, 2, 'pink', 'pills'], [7, 2, 'pink', 'three'],
  [2, 3, 'green', 'slash'], [4, 3, 'blue', 'dd'], [6, 3, 'blue', 'diamond'],
  [3, 4, 'pink', 'flower'], [5, 4, 'purple', 'ring'], [7, 4, 'green', 'flower'],
  [4, 5, 'orange', 'three'],
  [3, 6, 'purple', 'arc'], [5, 6, 'green', 'dot'],
]

export default function Tiles({ className = '' }) {
  return (
    <svg viewBox="75 0 525 525" className={className} aria-hidden="true" focusable="false">
      {TILES.map(([c, r, color, shape], i) => (
        <g key={i} transform={`translate(${c * 75} ${r * 75})`}>
          <g className="animate-tile-in" style={{ animationDelay: `${i * 70}ms`, transformBox: 'fill-box', transformOrigin: 'center' }}>
            <rect width="75" height="75" fill={C[color]} />
            {SHAPES[shape](C[color])}
          </g>
        </g>
      ))}
    </svg>
  )
}
