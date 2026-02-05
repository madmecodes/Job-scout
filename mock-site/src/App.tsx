import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Home from './pages/Home'
import JobDetail from './pages/JobDetail'
import ApplyForm from './pages/ApplyForm'

const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/jobs/:slug', element: <JobDetail /> },
  { path: '/jobs/:slug/apply', element: <ApplyForm /> },
])

export default function App() {
  return <RouterProvider router={router} />
}
