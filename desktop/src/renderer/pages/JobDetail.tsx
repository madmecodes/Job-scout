import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { RootState, AppDispatch } from '../store/index'
import { fetchAnalysis } from '../store/analysisSlice'
import { applyJob } from '../store/jobsSlice'
import ScoreCard from '../components/ScoreCard'
import ParamBar from '../components/ParamBar'
import FieldMapper from '../components/FieldMapper'
import SuggestionList from '../components/SuggestionList'

export default function JobDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()

  const job = useSelector((state: RootState) => state.jobs.list.find((j) => j.id === id))
  const { current: analysis, fieldMappings, loading } = useSelector((state: RootState) => state.analysis)
  const { applying } = useSelector((state: RootState) => state.jobs)

  useEffect(() => {
    if (id) dispatch(fetchAnalysis(id))
  }, [id, dispatch])

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
        <p className="text-gray-400">
          Job not found.{' '}
          <button onClick={() => navigate('/dashboard')} className="text-indigo-400 hover:underline">Go back</button>
        </p>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-900 text-gray-100 flex">
      <nav className="w-56 bg-gray-800 flex flex-col shrink-0 overflow-y-auto" style={{ WebkitAppRegion: 'drag' } as any}>
        <div className="px-4 py-6 cursor-move">
          <h1 className="text-lg font-bold text-white">Job Scout</h1>
          <p className="text-xs text-gray-400 mt-1">AI Job Assistant</p>
        </div>
        <div className="flex-1 px-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <button onClick={() => navigate('/')} className="w-full text-left px-3 py-2 rounded-md text-gray-300 hover:bg-gray-700 text-sm">
            Profile
          </button>
          <button onClick={() => navigate('/dashboard')} className="w-full text-left px-3 py-2 rounded-md text-gray-300 hover:bg-gray-700 text-sm mt-1">
            Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
        <button onClick={() => navigate('/dashboard')} className="text-indigo-400 hover:underline text-sm mb-4">
          &larr; Back to Dashboard
        </button>

        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white">{job.title}</h2>
          <p className="text-gray-500">{job.company}</p>

          {loading ? (
            <div className="text-gray-400 mt-8">Loading analysis...</div>
          ) : analysis ? (
            <div className="grid grid-cols-3 gap-6 mt-6">
              <div className="col-span-1 space-y-5">
                <div className="bg-gray-800 rounded-lg p-6 text-center">
                  <ScoreCard score={analysis.overallScore} label="Overall Match" />
                </div>

                <div className="bg-gray-800 rounded-lg p-5 space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Breakdown</h3>
                  <ParamBar label="Skill Match" value={analysis.skillMatch} weight="35%" color="indigo" />
                  <ParamBar label="Experience" value={analysis.experienceScore} weight="30%" color="blue" />
                  <ParamBar label="Education" value={analysis.educationScore} weight="20%" color="emerald" />
                  <ParamBar label="Project Fit" value={analysis.projectFit} weight="15%" color="amber" />
                </div>
              </div>

              <div className="col-span-2 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-800 rounded-lg p-5">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Suggestions</h3>
                    <SuggestionList items={analysis.suggestions} type="suggestion" />
                  </div>
                  <div className="bg-gray-800 rounded-lg p-5">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Skill Gaps</h3>
                    <SuggestionList items={analysis.skillGaps} type="gap" />
                  </div>
                </div>

                <div className="bg-gray-800 rounded-lg p-5">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Form Field Mapping
                    <span className="text-gray-600 normal-case font-normal ml-2">(detected via CDP)</span>
                  </h3>
                  <FieldMapper mappings={fieldMappings} />
                </div>

                {job.status === 'done' && !job.appliedAt && (
                  <div className="bg-gray-800 rounded-lg p-5">
                    <button
                      onClick={() => id && dispatch(applyJob(id))}
                      disabled={applying}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-md transition"
                    >
                      {applying ? 'Applying...' : 'Apply Now'}
                    </button>
                  </div>
                )}

                {job.appliedAt && (
                  <div className="bg-gray-800 rounded-lg p-5">
                    <div className="text-center text-green-400 font-semibold">
                      Applied on {new Date(job.appliedAt).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-gray-400 mt-8">No analysis available.</div>
          )}
        </div>
      </main>
    </div>
  )
}
