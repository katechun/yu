import { Link, Route, Routes, Navigate } from 'react-router-dom'
import ProfileDashboard from './components/ProfileDashboard'
import CatchForm from './components/CatchForm'
import CatchList from './components/CatchList'

export default function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AnglerHub</h1>
        <nav>
          <Link to="/profile">Profile</Link>
          <Link to="/catches/new">New Catch</Link>
          <Link to="/catches">My Catches</Link>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/profile" replace />} />
          <Route path="/profile" element={<ProfileDashboard />} />
          <Route path="/catches/new" element={<CatchForm />} />
          <Route path="/catches" element={<CatchList />} />
        </Routes>
      </main>
    </div>
  )
}
