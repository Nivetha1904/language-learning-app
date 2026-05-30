import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { auth } from './firebase'
import { onAuthStateChanged } from 'firebase/auth'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Learn from './pages/Learn'
import Games from './pages/Games'
import Profile from './pages/Profile'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0a0a0f',display:'flex',
      alignItems:'center',justifyContent:'center',flexDirection:'column',gap:'16px'}}>
      <div style={{fontSize:'3rem'}}>🗣️</div>
      <div style={{color:'#6C63FF',fontSize:'1.5rem',fontWeight:'700'}}>LinguaLearn</div>
    </div>
  )

  return (
    <Router>
      <Routes>
        <Route path="/" element={!user ? <Home /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/" />} />
        <Route path="/learn" element={user ? <Learn /> : <Navigate to="/" />} />
        <Route path="/games" element={user ? <Games /> : <Navigate to="/" />} />
        <Route path="/profile" element={user ? <Profile /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  )
}

export default App