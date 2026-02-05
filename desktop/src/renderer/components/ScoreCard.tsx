interface ScoreCardProps {
  score: number
  label: string
}

export default function ScoreCard({ score, label }: ScoreCardProps) {
  const pct = Math.min((score / 10) * 100, 100)
  const color = score >= 7 ? '#4ade80' : score >= 5 ? '#facc15' : '#f87171'

  const radius = 40
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (pct / 100) * circumference

  return (
    <div>
      <svg width="120" height="120" className="mx-auto">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#374151" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
        <text x="60" y="58" textAnchor="middle" fill="white" fontSize="24" fontWeight="bold">
          {score.toFixed(1)}
        </text>
        <text x="60" y="76" textAnchor="middle" fill="#9ca3af" fontSize="11">
          /10
        </text>
      </svg>
      <p className="text-gray-400 text-sm mt-2">{label}</p>
    </div>
  )
}
