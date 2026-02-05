import { FieldMappingData } from '../api/client'

interface FieldMapperProps {
  mappings: FieldMappingData[]
}

export default function FieldMapper({ mappings }: FieldMapperProps) {
  if (mappings.length === 0) {
    return <p className="text-gray-600 text-sm italic">No field mappings available.</p>
  }

  // group by field name since checkboxes/radios can have multiple values
  const groupedByName = mappings.reduce(
    (acc, m) => {
      const key = m.formField.name
      if (!acc[key]) {
        acc[key] = { field: m.formField, values: [] }
      }
      if (m.mappedValue) {
        acc[key].values.push({ value: m.mappedValue, confidence: m.confidence })
      }
      return acc
    },
    {} as Record<string, { field: any; values: Array<{ value: string; confidence: number }> }>
  )

  return (
    <div className="space-y-2">
      {Object.entries(groupedByName).map(([fieldName, { field, values }]) => (
        <div key={fieldName} className="flex items-start justify-between bg-gray-700 bg-opacity-30 p-2.5 rounded text-sm">
          <div className="flex-1">
            <div className="flex items-center gap-1">
              <span className="text-gray-300 font-medium">{field.name}</span>
              <span className="text-gray-600 text-xs">({field.type})</span>
              {field.required && <span className="text-red-400">*</span>}
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {values.length > 0 ? (
                values.map((v, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded text-xs ${
                      v.value === 'Manual upload required'
                        ? 'bg-amber-900 text-amber-300'
                        : 'bg-indigo-900 text-indigo-300'
                    }`}
                  >
                    {v.value === 'MANUAL_UPLOAD_REQUIRED' ? 'Manual upload' : v.value}
                  </span>
                ))
              ) : (
                <span className="text-gray-600 italic text-xs">&mdash; not provided</span>
              )}
            </div>
          </div>
          {values.length > 0 && (
            <div className="ml-3 text-right">
              <span className="text-xs text-gray-400">
                {Math.round(values.reduce((sum, v) => sum + v.confidence, 0) / values.length * 100)}%
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
