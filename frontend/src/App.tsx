import { useEffect, useState } from 'react'

import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'

import { saveToken, setAuthToken } from './api'
import AppShell from './layouts/AppShell'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import ModelInsightsPage from './pages/ModelInsights'
import PredictPage from './pages/Predict'
import Register from './pages/Register'
import StudentsPage from './pages/Students'

function PublicRoutes({ onAuth }: { onAuth: (token: string) => void }) {
  const navigate = useNavigate()

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Login
            onLogin={(token) => {
              onAuth(token)
              navigate('/', { replace: true })
            }}
            showRegister={() => navigate('/register')}
          />
        }
      />
      <Route
        path="/register"
        element={
          <Register
            onRegister={(token) => {
              onAuth(token)
              navigate('/', { replace: true })
            }}
            showLogin={() => navigate('/login')}
          />
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function ProtectedRoutes({ onSignOut }: { onSignOut: () => void }) {
  return (
    <AppShell onSignOut={onSignOut}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/predict" element={<PredictPage />} />
        <Route path="/insights" element={<ModelInsightsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

function App() {
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const savedToken = localStorage.getItem('edupredict_token')
    if (savedToken) {
      setAuthToken(savedToken)
      setToken(savedToken)
    }
  }, [])

  return (
    <BrowserRouter>
      {token ? (
        <ProtectedRoutes
          onSignOut={() => {
            saveToken(null)
            setToken(null)
          }}
        />
      ) : (
        <PublicRoutes onAuth={(value) => setToken(value)} />
      )}
    </BrowserRouter>
  )
}

export default App
