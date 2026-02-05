import { Link } from 'react-router-dom'
import { jobs } from '../data/jobs'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Careers</h1>
          <p className="text-gray-500 text-sm">Find your next opportunity</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div>
                  <Link to={`/jobs/${job.slug}`} className="text-xl font-semibold text-blue-600 hover:underline">
                    {job.title}
                  </Link>
                  <p className="text-gray-600">{job.company}</p>
                </div>
                <span className="bg-blue-50 text-blue-700 text-sm px-3 py-1 rounded-full">{job.type}</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {job.requiredSkills.slice(0, 4).map((skill) => (
                  <span key={skill} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">{skill}</span>
                ))}
                {job.requiredSkills.length > 4 && (
                  <span className="text-gray-400 text-xs">+{job.requiredSkills.length - 4} more</span>
                )}
              </div>

              <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                <span>{job.location}</span>
                <span>{job.salary}</span>
                <span>{job.experience}</span>
              </div>

              <div className="mt-4 flex gap-2">
                <Link to={`/jobs/${job.slug}`} className="text-sm text-blue-600 hover:underline">View Details</Link>
                <span className="text-gray-300">|</span>
                <Link to={`/jobs/${job.slug}/apply`} className="text-sm text-green-600 hover:underline">Apply Now</Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
