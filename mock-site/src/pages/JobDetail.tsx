import { Link, useParams } from 'react-router-dom'
import { getJobBySlug } from '../data/jobs'

export default function JobDetail() {
  const { slug } = useParams()
  const job = getJobBySlug(slug!)

  if (!job) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Job not found</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link to="/" className="text-sm text-blue-600 hover:underline">&larr; All Jobs</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 data-testid="job-title" className="text-3xl font-bold text-gray-900">{job.title}</h1>
              <p data-testid="job-company" className="text-xl text-gray-600 mt-1">{job.company}</p>
            </div>
            <Link
              to={`/jobs/${job.slug}/apply`}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
            >
              Apply Now
            </Link>
          </div>

          <div className="mt-4 flex gap-4 text-sm text-gray-500">
            <span>{job.location}</span>
            <span>|</span>
            <span>{job.type}</span>
            <span>|</span>
            <span>{job.salary}</span>
          </div>

          <div className="mt-6">
            <p data-testid="job-description" className="text-gray-700 leading-relaxed">{job.description}</p>
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900">Required Skills</h2>
            <div data-testid="required-skills" className="mt-2 flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <span key={skill} data-testid="skill-tag" className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900">Preferred Skills</h2>
            <div data-testid="preferred-skills" className="mt-2 flex flex-wrap gap-2">
              {job.preferredSkills.map((skill) => (
                <span key={skill} data-testid="skill-tag" className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900">Experience & Education</h2>
            <p data-testid="job-experience" className="text-gray-600 mt-1">Experience: {job.experience}</p>
            <p data-testid="job-education" className="text-gray-600">Education: {job.education}</p>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-gray-900">Responsibilities</h2>
            <ul data-testid="responsibilities" className="mt-2 list-disc list-inside text-gray-600 space-y-1">
              {job.responsibilities.map((resp) => (
                <li key={resp}>{resp}</li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}
