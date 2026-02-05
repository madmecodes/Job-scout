import OpenAI from 'openai'
import { ExtractedFormField } from './FormFieldService.js'

// Extracts JSON from LLM output that may be wrapped in markdown or mixed with text
function extractJSON(text: string): string {
  const mdMatch = text.match(/```(?:json)?\n([\s\S]*?)\n```/)
  if (mdMatch) return mdMatch[1].trim()

  const start = text.indexOf('{')
  if (start !== -1) {
    let depth = 0
    for (let i = start; i < text.length; i++) {
      if (text[i] === '{') depth++
      if (text[i] === '}') depth--
      if (depth === 0) return text.slice(start, i + 1)
    }
  }

  return text
}

const client = new OpenAI({
  apiKey: process.env.FIREWORKS_API_KEY,
  baseURL: 'https://api.fireworks.ai/inference/v1',
})

const DEEPSEEK_MODEL = 'accounts/fireworks/models/deepseek-v3p1'

export interface FieldMappingResult {
  formFieldName: string
  mappedValue: string
  confidence: number   // 0.0 - 1.0
  reasoning: string
}

export interface ProfileForMapping {
  name: string
  email: string
  skills: string[]
  yearsExp: number
  education: string
  bio: string
  resume: string
}

// Maps candidate profile onto detected form fields using Deepseek
export class FieldMappingService {
  static async mapProfileToFields(
    profile: ProfileForMapping,
    formFields: ExtractedFormField[]
  ): Promise<FieldMappingResult[]> {
    const fieldsJSON = JSON.stringify(
      formFields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        placeholder: f.placeholder,
        options: f.options,
        required: f.required,
      }))
    )

    const prompt = `You are helping fill out a job application form. Map the candidate's profile to each form field.

CANDIDATE:
Name: ${profile.name}
Email: ${profile.email}
Skills: ${profile.skills.join(', ')}
Years of Experience: ${profile.yearsExp}
Education: ${profile.education}
Bio: ${profile.bio}
Resume: ${profile.resume || '(not provided)'}

FORM FIELDS (JSON):
${fieldsJSON}

Rules:
- For select/radio fields, mappedValue MUST be one of the available options (case-sensitive match)
- For textarea fields named "resume", paste the candidate's resume text directly
- For fields you cannot determine, return empty string
- For checkbox fields (skills), return the matching skill value if the candidate has it, empty if not
- firstName and lastName: split the candidate name
- confidence: 0.0 to 1.0 based on how sure you are

CRITICAL: Return ONLY valid JSON with no markdown, no explanation, no text before or after. Output must be parseable by JSON.parse().

Output format:
{
  "mappings": [
    {
      "formFieldName": "<name attribute>",
      "mappedValue": "<value>",
      "confidence": <number>,
      "reasoning": "<brief explanation>"
    }
  ]
}`

    const response = await client.chat.completions.create({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: 'You are a JSON generator. Output ONLY valid JSON, nothing else.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.0,
    })

    const content = response.choices[0]?.message?.content || '{"mappings":[]}'
    console.log('[FieldMappingService] Deepseek raw response:', content)

    let results: FieldMappingResult[]
    try {
      const jsonStr = extractJSON(content)
      console.log('[FieldMappingService] Extracted JSON:', jsonStr.slice(0, 200))

      const parsed = JSON.parse(jsonStr)
      results = parsed.mappings || parsed.results || (Array.isArray(parsed) ? parsed : [])
    } catch (e) {
      console.error('[FieldMappingService] JSON parse failed:', e instanceof Error ? e.message : e)
      results = []
    }

    return results
  }
}
