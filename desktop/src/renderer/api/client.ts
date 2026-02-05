import axios from 'axios'

const BACKEND_URL = 'http://localhost:3333'

export const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
})

export interface ProfileData {
  id?: string
  name: string
  email: string
  skills: string[]
  yearsExp: number
  education: string
  bio: string
  resume: string
}

export interface JobData {
  id: string
  url: string
  title: string
  company: string
  description: string
  requiredSkills: string[]
  preferredSkills: string[]
  experience: string
  education: string
  responsibilities: string[]
  status: string // pending | scraping | analyzing | done | error
  errorMessage: string | null
  appliedAt: string | null
}

export interface FormFieldData {
  id: string
  jobId: string
  name: string
  label: string
  type: string
  placeholder: string
  options: string[]
  required: boolean
}

export interface FieldMappingData {
  id: string
  jobId: string
  formFieldId: string
  mappedValue: string
  confidence: number
  reasoning: string
  formField: FormFieldData
}

export interface AnalysisData {
  id: string
  jobId: string
  overallScore: number
  skillMatch: number
  experienceScore: number
  educationScore: number
  projectFit: number
  suggestions: string[]
  skillGaps: string[]
}
