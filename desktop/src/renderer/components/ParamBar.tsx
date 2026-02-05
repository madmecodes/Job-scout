interface ParamBarProps {
  label: string
  value: number
  weight: string
  color: 'indigo' | 'blue' | 'emerald' | 'amber'
}

const colorClasses: Record<string, string> = {
  indigo: 'bg-indigo-500',
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
}

export default function ParamBar({ label, value, weight, color }: ParamBarProps) {
  const pct = Math.min((value / 10) * 100, 100)

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-300">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-600">{weight}</span>
          <span className="text-sm font-semibold text-white">{value.toFixed(1)}</span>
        </div>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className={`${colorClasses[color]} h-2 rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
