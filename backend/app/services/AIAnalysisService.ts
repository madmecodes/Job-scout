import OpenAI from 'openai'

// Extracts JSON from LLM output that may be wrapped in markdown or mixed with text
function extractJSON(text: string): string {
  const mdMatch = text.match(/```(?:json)?\n([\s\S]*?)\n```/)
  if (mdMatch) return mdMatch[1].trim()

  // find first top-level JSON object by tracking brace depth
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

export interface ProfileData {
  name: string
  skills: string[]
  yearsExp: number
  education: string
  bio: string
  resume: string
}

export interface JobData {
  title: string
  company: string
  description: string
  requiredSkills: string[]
  preferredSkills: string[]
  experience: string
  education: string
  responsibilities: string[]
}

export interface AnalysisScores {
  overallScore: number
  skillMatch: number
  experienceScore: number
  educationScore: number
  projectFit: number
  suggestions: string[]
  skillGaps: string[]
}

// Scores candidate vs job match using Deepseek (weights: skill 35%, exp 30%, edu 20%, project 15%)
export class AIAnalysisService {
  static async analyzeMatch(profile: ProfileData, job: JobData): Promise<AnalysisScores> {
    const prompt = `You are a job matching expert. Analyze how well the candidate's FULL RESUME matches the job description and return ONLY valid JSON (no markdown, no extra text).

JOB:
Title: ${job.title}
Company: ${job.company}
Description: ${job.description}
Required Skills: ${job.requiredSkills.join(', ')}
Preferred Skills: ${job.preferredSkills.join(', ')}
Experience Expected: ${job.experience}
Education Required: ${job.education}
Responsibilities: ${job.responsibilities.join('; ')}

CANDIDATE RESUME:
${profile.resume || `Name: ${profile.name}
Skills: ${profile.skills.join(', ')}
Years of Experience: ${profile.yearsExp}
Education: ${profile.education}
Bio: ${profile.bio}`}

Analyze the COMPLETE RESUME TEXT (not just the summary fields) and score each parameter 0-10:
- skillMatch: overlap between ALL skills mentioned in resume and required + preferred skills
- experienceScore: how well the candidate's work experience, projects, and achievements match the job requirements
- educationScore: how well education background aligns
- projectFit: how well the candidate's experience, projects, and background fit the role responsibilities
- overallScore: weighted composite (skillMatch*0.35 + experienceScore*0.30 + educationScore*0.20 + projectFit*0.15), rounded to 1 decimal

Also return:
- suggestions: 3-5 actionable resume/application tips based on the full resume analysis
- skillGaps: skills the job requires that are NOT found in the candidate's resume

Return ONLY this JSON:
{
  "overallScore": <number>,
  "skillMatch": <number>,
  "experienceScore": <number>,
  "educationScore": <number>,
  "projectFit": <number>,
  "suggestions": ["..."],
  "skillGaps": ["..."]
}`

    const response = await client.chat.completions.create({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: 'You are a JSON generator. Output ONLY valid JSON, nothing else. No explanation, no markdown.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.0,
    })

    const content = response.choices[0]?.message?.content || '{}'
    console.log('[AIAnalysisService] Deepseek raw response:', content)

    const jsonStr = extractJSON(content)
    console.log('[AIAnalysisService] Extracted JSON:', jsonStr.slice(0, 200))

    const result = JSON.parse(jsonStr) as AnalysisScores

    const clamp = (v: number) => Math.min(10, Math.max(0, v))
    return {
      overallScore: clamp(result.overallScore),
      skillMatch: clamp(result.skillMatch),
      experienceScore: clamp(result.experienceScore),
      educationScore: clamp(result.educationScore),
      projectFit: clamp(result.projectFit),
      suggestions: result.suggestions || [],
      skillGaps: result.skillGaps || [],
    }
  }
}
