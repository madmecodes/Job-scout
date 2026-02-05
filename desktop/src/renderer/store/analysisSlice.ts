import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api, AnalysisData, FieldMappingData } from '../api/client'

interface AnalysisState {
  current: AnalysisData | null
  fieldMappings: FieldMappingData[]
  loading: boolean
  error: string | null
}

const initialState: AnalysisState = {
  current: null,
  fieldMappings: [],
  loading: false,
  error: null,
}

export const fetchAnalysis = createAsyncThunk('analysis/fetch', async (jobId: string) => {
  const [analysisRes, mappingRes] = await Promise.all([
    api.get<AnalysisData>(`/analysis/${jobId}`),
    api.get<FieldMappingData[]>(`/field-mapping/${jobId}`),
  ])
  return { analysis: analysisRes.data, mappings: mappingRes.data }
})

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    clearAnalysis(state) {
      state.current = null
      state.fieldMappings = []
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalysis.pending, (state) => { state.loading = true })
      .addCase(fetchAnalysis.fulfilled, (state, action) => {
        state.current = action.payload.analysis
        state.fieldMappings = action.payload.mappings
        state.loading = false
      })
      .addCase(fetchAnalysis.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch analysis'
      })
  },
})

export const { clearAnalysis } = analysisSlice.actions
export default analysisSlice.reducer
