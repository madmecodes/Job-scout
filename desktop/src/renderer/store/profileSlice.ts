import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { api, ProfileData } from '../api/client'

interface ProfileState {
  data: ProfileData | null
  loading: boolean
  error: string | null
  saved: boolean
}

const initialState: ProfileState = {
  data: null,
  loading: false,
  error: null,
  saved: false,
}

export const fetchProfile = createAsyncThunk('profile/fetch', async () => {
  const res = await api.get<ProfileData>('/profile')
  return res.data
})

export const saveProfile = createAsyncThunk('profile/save', async (profile: ProfileData) => {
  const res = await api.post<ProfileData>('/profile', profile)
  return res.data
})

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    updateField(state, action: PayloadAction<{ field: keyof ProfileData; value: unknown }>) {
      if (!state.data) {
        state.data = { name: '', email: '', skills: [], yearsExp: 0, education: '', bio: '' }
      }
      ;(state.data as Record<string, unknown>)[action.payload.field] = action.payload.value
      state.saved = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => { state.loading = true })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.data = action.payload
        state.loading = false
        state.saved = !!action.payload
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to fetch profile'
      })
      .addCase(saveProfile.pending, (state) => { state.loading = true })
      .addCase(saveProfile.fulfilled, (state, action) => {
        state.data = action.payload
        state.loading = false
        state.saved = true
      })
      .addCase(saveProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Failed to save profile'
      })
  },
})

export const { updateField } = profileSlice.actions
export default profileSlice.reducer
