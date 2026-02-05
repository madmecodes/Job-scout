interface SuggestionListProps {
  items: string[]
  type: 'suggestion' | 'gap'
}

export default function SuggestionList({ items, type }: SuggestionListProps) {
  if (!items || items.length === 0) {
    return <p className="text-gray-600 text-sm italic">None</p>
  }

  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className={`mt-0.5 text-xs font-bold ${type === 'suggestion' ? 'text-green-400' : 'text-red-400'}`}>
            {type === 'suggestion' ? '->' : 'x'}
          </span>
          <span className="text-gray-300 text-sm leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  )
}
