import { createHashRouter, RouterProvider } from 'react-router-dom'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import JobDetailPage from './pages/JobDetail'

// hash router required -- Electron loads from disk, no server for URL resolution
const router = createHashRouter([
  { path: '/', element: <Profile /> },
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/jobs/:id', element: <JobDetailPage /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
