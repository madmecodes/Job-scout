import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getJobBySlug } from '../data/jobs'

const experienceOptions = ['0-1 years', '1-3 years', '3-5 years', '5+ years']
const educationOptions = ['High School', "Bachelor's Degree", "Master's Degree", 'PhD']
const referralOptions = ['LinkedIn', 'Indeed', 'Referral', 'Google', 'Other']

export default function ApplyForm() {
  const { slug } = useParams()
  const job = getJobBySlug(slug!)
  const [submitted, setSubmitted] = useState(false)

  if (!job) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Job not found</div>
  }

  const allSkills = [...new Set([...job.requiredSkills, ...job.preferredSkills])]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-lg shadow p-8 max-w-md w-full text-center">
          <div className="text-green-500 text-5xl mb-4">Done</div>
          <h2 className="text-xl font-bold text-gray-900">Application Submitted</h2>
          <p className="text-gray-500 mt-2">Thank you for applying to {job.title} at {job.company}!</p>
          <Link to="/" className="mt-6 inline-block text-blue-600 hover:underline">Back to Jobs</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <Link to={`/jobs/${slug}`} className="text-sm text-blue-600 hover:underline">&larr; Back to {job.title}</Link>
          <h1 className="text-xl font-bold text-gray-900 mt-1">Apply: {job.title} at {job.company}</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name *</label>
              <input
                type="text" id="firstName" name="firstName" required
                placeholder="John"
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name *</label>
              <input
                type="text" id="lastName" name="lastName" required
                placeholder="Doe"
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email *</label>
            <input
              type="email" id="email" name="email" required
              placeholder="john@example.com"
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
            <input
              type="tel" id="phone" name="phone"
              placeholder="+1 (555) 000-0000"
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700">LinkedIn URL</label>
              <input
                type="url" id="linkedinUrl" name="linkedinUrl"
                placeholder="https://linkedin.com/in/..."
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="githubUrl" className="block text-sm font-medium text-gray-700">GitHub URL</label>
              <input
                type="url" id="githubUrl" name="githubUrl"
                placeholder="https://github.com/..."
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="yearsExperience" className="block text-sm font-medium text-gray-700">Years of Experience *</label>
              <select id="yearsExperience" name="yearsExperience" required
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Select...</option>
                {experienceOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="educationLevel" className="block text-sm font-medium text-gray-700">Education Level *</label>
              <select id="educationLevel" name="educationLevel" required
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Select...</option>
                {educationOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Relevant Skills</label>
            <div className="grid grid-cols-3 gap-2">
              {allSkills.map((skill) => (
                <label key={skill} className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" name="skills" value={skill} className="rounded" />
                  {skill}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="resume" className="block text-sm font-medium text-gray-700">Paste Resume *</label>
            <textarea
              id="resume" name="resume" rows={5} required
              placeholder="Paste your resume text here..."
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700">Cover Letter</label>
            <textarea
              id="coverLetter" name="coverLetter" rows={4}
              placeholder="Tell us why you're a great fit..."
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="referralSource" className="block text-sm font-medium text-gray-700">How did you hear about us?</label>
            <select id="referralSource" name="referralSource"
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">Select...</option>
              {referralOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors"
          >
            Submit Application
          </button>
        </form>
      </main>
    </div>
  )
}
