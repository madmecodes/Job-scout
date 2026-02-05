import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { api, JobData } from '../api/client'

interface JobsState {
  list: JobData[]
  selectedJobId: string | null
  loading: boolean
  scraping: boolean
  applying: boolean
  error: string | null
  inputUrl: string
}

const initialState: JobsState = {
  list: [],
  selectedJobId: null,
  loading: false,
  scraping: false,
  applying: false,
  error: null,
  inputUrl: '',
}

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async () => {
  const res = await api.get<JobData[]>('/jobs')
  return res.data
})

export const scrapeJob = createAsyncThunk('jobs/scrape', async (url: string) => {
  const res = await api.post<{ id: string; status: string }>('/jobs/scrape', { url })
  return res.data
})

export const pollJobStatus = createAsyncThunk('jobs/poll', async (jobId: string) => {
  const res = await api.get<JobData>(`/jobs/${jobId}`)
  return res.data
})

export const applyJob = createAsyncThunk('jobs/apply', async (jobId: string) => {
  const res = await api.post<{ success: boolean; message?: string; error?: string }>(`/jobs/${jobId}/apply`, {})
  return { jobId, ...res.data }
})

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setInputUrl(state, action: PayloadAction<string>) {
      state.inputUrl = action.payload
    },
    selectJob(state, action: PayloadAction<string>) {
      state.selectedJobId = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.loading = true })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.list = action.payload
        state.loading = false
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch jobs'
      })
      .addCase(scrapeJob.pending, (state) => { state.scraping = true })
      .addCase(scrapeJob.fulfilled, (state) => {
        state.scraping = false
        state.inputUrl = ''
      })
      .addCase(scrapeJob.rejected, (state, action) => {
        state.scraping = false
        state.error = action.error.message || 'Failed to scrape job'
      })
      .addCase(pollJobStatus.fulfilled, (state, action) => {
        const job = action.payload
        const idx = state.list.findIndex((j) => j.id === job.id)
        if (idx !== -1) state.list[idx] = job
        else state.list.unshift(job)
      })
      .addCase(applyJob.pending, (state) => { state.applying = true })
      .addCase(applyJob.fulfilled, (state, action) => {
        state.applying = false
        const job = state.list.find((j) => j.id === action.payload.jobId)
        if (job && !job.appliedAt) {
          job.appliedAt = new Date().toISOString()
        }
      })
      .addCase(applyJob.rejected, (state, action) => {
        state.applying = false
        state.error = action.error.message || 'Failed to apply for job'
      })
  },
})

export const { setInputUrl, selectJob } = jobsSlice.actions
export default jobsSlice.reducer
