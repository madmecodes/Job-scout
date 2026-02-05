import { useEffect, useRef, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { RootState, AppDispatch } from '../store/index'
import { fetchJobs, scrapeJob, setInputUrl, pollJobStatus } from '../store/jobsSlice'

export default function Dashboard() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { list, inputUrl, scraping, loading } = useSelector((state: RootState) => state.jobs)
  const pollingRef = useRef<Map<string, NodeJS.Timeout>>(new Map())

  useEffect(() => {
    dispatch(fetchJobs())
  }, [dispatch])

  // polls every 3s until job reaches done or error
  const startPolling = useCallback((jobId: string) => {
    if (pollingRef.current.has(jobId)) return

    const interval = setInterval(async () => {
      const result = await dispatch(pollJobStatus(jobId))
      const updated = result.payload as { status?: string } | undefined
      if (updated?.status === 'done' || updated?.status === 'error') {
        clearInterval(interval)
        pollingRef.current.delete(jobId)
      }
    }, 3000)

    pollingRef.current.set(jobId, interval)
  }, [dispatch])

  useEffect(() => {
    list.forEach((job) => {
      if (job.status === 'pending' || job.status === 'scraping' || job.status === 'analyzing') {
        startPolling(job.id)
      }
    })
    return () => {
      pollingRef.current.forEach((interval) => clearInterval(interval))
    }
  }, [list, startPolling])

  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputUrl.trim()) return
    await dispatch(scrapeJob(inputUrl.trim()))
    setTimeout(() => dispatch(fetchJobs()), 800)
  }

  const statusStyles: Record<string, string> = {
    done: 'bg-green-900 text-green-300',
    error: 'bg-red-900 text-red-300',
    scraping: 'bg-yellow-900 text-yellow-300',
    analyzing: 'bg-blue-900 text-blue-300',
    pending: 'bg-gray-700 text-gray-300',
  }

  return (
    <div className="h-screen bg-gray-900 text-gray-100 flex">
      <nav className="w-56 bg-gray-800 flex flex-col shrink-0 overflow-y-auto" style={{ WebkitAppRegion: 'drag' } as any}>
        <div className="px-4 py-6 cursor-move">
          <h1 className="text-lg font-bold text-white">Job Scout</h1>
          <p className="text-xs text-gray-400 mt-1">AI Job Assistant</p>
        </div>
        <div className="flex-1 px-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <button
            onClick={() => navigate('/')}
            className="w-full text-left px-3 py-2 rounded-md text-gray-300 hover:bg-gray-700 text-sm"
          >
            Profile
          </button>
          <button className="w-full text-left px-3 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium mt-1">
            Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-1">Dashboard</h2>
          <p className="text-gray-400 text-sm mb-6">
            Paste a job URL from the mock careers site. The app will scrape it, detect form fields via CDP, and score it against your profile.
          </p>

          <form onSubmit={handleScrape} className="flex gap-2 mb-8">
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => dispatch(setInputUrl(e.target.value))}
              placeholder="http://localhost:3001/jobs/frontend-engineer"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={scraping || !inputUrl.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap"
            >
              {scraping ? 'Queuing...' : 'Scrape & Analyze'}
            </button>
          </form>

          <div className="bg-gray-800 rounded-md p-3 mb-6 text-xs text-gray-400">
            <span className="text-gray-500">Available URLs:</span>{' '}
            <span className="text-indigo-300">http://localhost:3001/jobs/frontend-engineer</span>
            <span className="text-gray-600"> | </span>
            <span className="text-indigo-300">http://localhost:3001/jobs/backend-engineer</span>
            <span className="text-gray-600"> | </span>
            <span className="text-indigo-300">http://localhost:3001/jobs/fullstack-engineer</span>
          </div>

          {loading ? (
            <div className="text-gray-400">Loading...</div>
          ) : list.length === 0 ? (
            <div className="text-center py-16 text-gray-600">
              <p className="text-lg font-medium">No jobs yet</p>
              <p className="text-sm mt-1">Paste a URL above and hit Scrape & Analyze</p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((job) => (
                <div
                  key={job.id}
                  onClick={() => job.status === 'done' && navigate(`/jobs/${job.id}`)}
                  className={`bg-gray-800 border border-gray-700 rounded-lg p-4 transition-colors ${
                    job.status === 'done' ? 'cursor-pointer hover:border-indigo-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-white font-medium">{job.title || 'Processing...'}</h3>
                      <p className="text-gray-500 text-sm">{job.company || job.url}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusStyles[job.status] || statusStyles.pending}`}>
                      {job.status}
                    </span>
                  </div>

                  {job.status === 'error' && (
                    <p className="text-red-400 text-xs mt-2">{job.errorMessage}</p>
                  )}
                  {job.status === 'done' && (
                    <p className="text-indigo-400 text-xs mt-1">Click to view scores and field mapping</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
