import './App.css'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './state/AuthContext.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import TasksPage from './pages/TasksPage.jsx'

function PrivateRoute({ children }) {
  const { accessToken } = useAuth()
  return accessToken ? children : <Navigate to="/login" replace />
}

function App() {
  const { user, logout } = useAuth()
  return (
    <div className="container">
      <nav style={{ display: 'flex', gap: 12, padding: 12, borderBottom: '1px solid #eee' }}>
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/tasks">Tasks</Link>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/tasks" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/tasks"
          element={
            <PrivateRoute>
              <TasksPage />
            </PrivateRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default App
