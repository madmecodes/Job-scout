import { configureStore } from '@reduxjs/toolkit'
import profileReducer from './profileSlice'
import jobsReducer from './jobsSlice'
import analysisReducer from './analysisSlice'

export const store = configureStore({
  reducer: {
    profile: profileReducer,
    jobs: jobsReducer,
    analysis: analysisReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
