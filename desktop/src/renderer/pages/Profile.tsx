import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { RootState, AppDispatch } from '../store/index'
import { fetchProfile, saveProfile, updateField } from '../store/profileSlice'

export default function Profile() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { data, loading, saved, error } = useSelector((state: RootState) => state.profile)

  useEffect(() => {
    dispatch(fetchProfile())
  }, [dispatch])

  const profile = data || { name: '', email: '', skills: [], yearsExp: 0, education: '', bio: '', resume: '' }

  const handleSkillsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    dispatch(updateField({ field: 'skills', value: e.target.value }))
  }

  // split into array on blur to avoid re-renders while typing
  const handleSkillsBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    const skills = e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
    dispatch(updateField({ field: 'skills', value: skills }))
  }

  const handleSave = async () => {
    await dispatch(saveProfile(profile))
  }

  return (
    <div className="h-screen bg-gray-900 text-gray-100 flex">
      <nav className="w-56 bg-gray-800 flex flex-col shrink-0 overflow-y-auto" style={{ WebkitAppRegion: 'drag' } as any}>
        <div className="px-4 py-6 cursor-move">
          <h1 className="text-lg font-bold text-white">Job Scout</h1>
          <p className="text-xs text-gray-400 mt-1">AI Job Assistant</p>
        </div>
        <div className="flex-1 px-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
          <button className="w-full text-left px-3 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium">
            Profile
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full text-left px-3 py-2 rounded-md text-gray-300 hover:bg-gray-700 text-sm mt-1"
          >
            Dashboard
          </button>
        </div>
      </nav>

      <main className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-1">Your Profile</h2>
          <p className="text-gray-400 text-sm mb-6">
            Fill this in -- it's used to score jobs and auto-map application form fields.
          </p>

          {loading ? (
            <div className="text-gray-400">Loading...</div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => dispatch(updateField({ field: 'name', value: e.target.value }))}
                  placeholder="Your Name"
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Email *</label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => dispatch(updateField({ field: 'email', value: e.target.value }))}
                  placeholder="ayush@email.com"
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Skills (comma-separated) *</label>
                <textarea
                  value={typeof profile.skills === 'string' ? profile.skills : profile.skills.join(', ')}
                  onChange={handleSkillsChange}
                  onBlur={handleSkillsBlur}
                  placeholder="React, TypeScript, Node.js, PostgreSQL"
                  rows={2}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
                <div className="flex flex-wrap gap-1 mt-2">
                  {(Array.isArray(profile.skills) ? profile.skills : []).map((s) => (
                    <span key={s} className="bg-indigo-900 text-indigo-300 text-xs px-2 py-0.5 rounded">{s}</span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Years of Experience</label>
                  <input
                    type="number"
                    value={profile.yearsExp}
                    onChange={(e) => dispatch(updateField({ field: 'yearsExp', value: Number(e.target.value) }))}
                    min={0}
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Education</label>
                  <input
                    type="text"
                    value={profile.education}
                    onChange={(e) => dispatch(updateField({ field: 'education', value: e.target.value }))}
                    placeholder="Bachelor's in CS"
                    className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Bio / Summary</label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => dispatch(updateField({ field: 'bio', value: e.target.value }))}
                  placeholder="Brief description of your experience, projects, and interests..."
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Resume (paste text)</label>
                <textarea
                  value={profile.resume || ''}
                  onChange={(e) => dispatch(updateField({ field: 'resume', value: e.target.value }))}
                  placeholder="Paste your resume text here. This will be auto-filled into application forms..."
                  rows={5}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              {error && <p className="text-red-400 text-sm">{error}</p>}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSave}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Save Profile
                </button>
                {saved && <span className="text-green-400 text-sm">Saved</span>}

                <button
                  onClick={() => navigate('/dashboard')}
                  disabled={!saved}
                  className="ml-auto bg-gray-700 hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Continue to Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
