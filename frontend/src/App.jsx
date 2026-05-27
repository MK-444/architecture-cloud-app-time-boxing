import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import TimeBlockListPage   from './pages/TimeBlockListPage'
import TimeBlockDetailPage from './pages/TimeBlockDetailPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="topbar">
          <NavLink to="/" className="topbar-logo">
            TIME<span>PLANNER</span>
          </NavLink>
          <NavLink
            to="/"
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
            end
          >
            Schedule
          </NavLink>
        </header>
        <main>
          <Routes>
            <Route path="/"              element={<TimeBlockListPage />} />
            <Route path="/timeblock/:id" element={<TimeBlockDetailPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
