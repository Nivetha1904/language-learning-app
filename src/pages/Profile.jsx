import { useState, useEffect } from 'react'
import { auth, db } from '../firebase'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { signOut } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'

export default function Profile() {
  const [userData, setUserData] = useState(null)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('general')
  const [saved, setSaved] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const uid = auth.currentUser?.uid
    if (!uid) return
    getDoc(doc(db, 'users', uid)).then(snap => {
      if (snap.exists()) {
        const d = snap.data()
        setUserData(d)
        setName(d.name || '')
        setGoal(d.goal || 'general')
      }
    })
  }, [])

  const saveProfile = async () => {
    const uid = auth.currentUser?.uid
    if (!uid) return
    await updateDoc(doc(db, 'users', uid), { name, goal })
    setUserData({ ...userData, name, goal })
    setEditing(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  const badges = [
    { icon: '🌟', label: 'First Login', earned: true },
    { icon: '🔥', label: '7 Day Streak', earned: (userData?.streak || 0) >= 7 },
    { icon: '📚', label: '50 Words', earned: (userData?.wordsLearned || 0) >= 50 },
    { icon: '🏆', label: 'Quiz Master', earned: (userData?.xp || 0) >= 100 },
    { icon: '⚡', label: '500 XP', earned: (userData?.xp || 0) >= 500 },
    { icon: '💎', label: 'Level 5', earned: (userData?.level || 1) >= 5 },
  ]

  const goals = [
    { id: 'general', label: '🎯 General English' },
    { id: 'speaking', label: '🗣️ Speaking Confidence' },
    { id: 'vocab', label: '📚 Vocabulary Building' },
    { id: 'grammar', label: '✏️ Grammar Mastery' },
    { id: 'interview', label: '💼 Interview Prep' },
  ]

  const stats = [
    { icon: '⚡', label: 'Total XP', value: userData?.xp || 0, color: '#FFD700' },
    { icon: '🔥', label: 'Streak', value: `${userData?.streak || 0} days`, color: '#FF6B35' },
    { icon: '📚', label: 'Words Learned', value: userData?.wordsLearned || 0, color: '#6C63FF' },
    { icon: '⭐', label: 'Level', value: userData?.level || 1, color: '#00D4FF' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#E2E8F0' }}>
      {/* NAVBAR */}
      <nav style={{
        background:'#111118', borderBottom:'1px solid #ffffff08',
        padding:'14px 28px', display:'flex',
        justifyContent:'space-between', alignItems:'center'
      }}>
        <span style={{
          fontWeight:'800', fontSize:'1.1rem',
          background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
        }}>🗣️ LinguaLearn</span>
        <button onClick={() => navigate('/dashboard')}
          style={{ background:'none', border:'1px solid #ffffff15',
            color:'#555570', padding:'7px 16px', borderRadius:'8px', cursor:'pointer' }}>
          ← Dashboard
        </button>
      </nav>

      <div style={{ maxWidth:'800px', margin:'0 auto', padding:'28px 20px' }}>

        {/* SAVED TOAST */}
        {saved && (
          <div style={{
            position:'fixed', top:'24px', right:'24px',
            background:'#00E676', color:'#000', padding:'12px 24px',
            borderRadius:'10px', fontWeight:'700', zIndex:999, fontSize:'0.9rem'
          }}>✅ Profile Saved!</div>
        )}

        {/* PROFILE HEADER */}
        <div style={{
          background:'linear-gradient(135deg,#6C63FF20,#00D4FF10)',
          border:'1px solid #6C63FF30', borderRadius:'20px',
          padding:'28px', marginBottom:'20px', textAlign:'center'
        }}>
          <div style={{
            width:'80px', height:'80px', borderRadius:'50%',
            background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'2rem', margin:'0 auto 14px', fontWeight:'800', color:'white'
          }}>
            {(userData?.name || 'L')[0].toUpperCase()}
          </div>
          <h2 style={{ fontSize:'1.4rem', fontWeight:'800', marginBottom:'4px' }}>
            {userData?.name || 'Learner'}
          </h2>
          <p style={{ color:'#555570', fontSize:'0.82rem', marginBottom:'12px' }}>
            {auth.currentUser?.email}
          </p>
          <div style={{
            display:'inline-block', background:'#6C63FF20',
            border:'1px solid #6C63FF30', borderRadius:'20px',
            padding:'4px 14px', fontSize:'0.75rem', color:'#6C63FF', fontWeight:'600'
          }}>
            🎯 {goals.find(g => g.id === goal)?.label || 'General English'}
          </div>
        </div>

        {/* STATS */}
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          gap:'12px', marginBottom:'20px'
        }}>
          {stats.map(s => (
            <div key={s.label} style={{
              background:'#111118', border:'1px solid #ffffff08',
              borderRadius:'12px', padding:'16px', textAlign:'center'
            }}>
              <div style={{ fontSize:'1.4rem', marginBottom:'6px' }}>{s.icon}</div>
              <div style={{ fontSize:'1.2rem', fontWeight:'800', color:s.color }}>
                {s.value}
              </div>
              <div style={{ fontSize:'0.65rem', color:'#555570', marginTop:'2px',
                textTransform:'uppercase', letterSpacing:'1px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* EDIT PROFILE */}
        <div style={{
          background:'#111118', border:'1px solid #ffffff08',
          borderRadius:'16px', padding:'24px', marginBottom:'20px'
        }}>
          <div style={{ display:'flex', justifyContent:'space-between',
            alignItems:'center', marginBottom:'20px' }}>
            <h3 style={{ fontSize:'0.95rem', fontWeight:'700' }}>✏️ Edit Profile</h3>
            <button onClick={() => setEditing(!editing)}
              style={{ background:'#6C63FF20', border:'1px solid #6C63FF30',
                color:'#6C63FF', padding:'6px 14px', borderRadius:'8px',
                cursor:'pointer', fontSize:'0.78rem', fontWeight:'600' }}>
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          <div style={{ marginBottom:'16px' }}>
            <label style={{ fontSize:'0.72rem', color:'#555570',
              textTransform:'uppercase', letterSpacing:'1px',
              display:'block', marginBottom:'6px' }}>Display Name</label>
            <input value={name} onChange={e => setName(e.target.value)}
              disabled={!editing}
              style={{ width:'100%', padding:'11px 14px', background:'#0a0a0f',
                border:'1px solid #ffffff15', borderRadius:'8px',
                color: editing ? '#E2E8F0' : '#555570',
                fontSize:'0.9rem', outline:'none' }}/>
          </div>

          <div style={{ marginBottom:'20px' }}>
            <label style={{ fontSize:'0.72rem', color:'#555570',
              textTransform:'uppercase', letterSpacing:'1px',
              display:'block', marginBottom:'10px' }}>Learning Goal</label>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px' }}>
              {goals.map(g => (
                <button key={g.id}
                  onClick={() => editing && setGoal(g.id)}
                  style={{
                    padding:'10px', borderRadius:'8px', cursor: editing ? 'pointer' : 'default',
                    fontWeight:'500', fontSize:'0.78rem', textAlign:'left',
                    border: goal === g.id ? '1px solid #6C63FF' : '1px solid #ffffff10',
                    background: goal === g.id ? '#6C63FF20' : '#0a0a0f',
                    color: goal === g.id ? '#6C63FF' : '#555570'
                  }}>{g.label}</button>
              ))}
            </div>
          </div>

          {editing && (
            <button onClick={saveProfile}
              style={{ width:'100%', padding:'12px',
                background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
                color:'white', border:'none', borderRadius:'10px',
                cursor:'pointer', fontWeight:'700', fontSize:'0.9rem' }}>
              💾 Save Profile
            </button>
          )}
        </div>

        {/* BADGES */}
        <div style={{
          background:'#111118', border:'1px solid #ffffff08',
          borderRadius:'16px', padding:'24px', marginBottom:'20px'
        }}>
          <h3 style={{ fontSize:'0.95rem', fontWeight:'700', marginBottom:'16px' }}>
            🏅 Badges & Achievements
          </h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'10px' }}>
            {badges.map(b => (
              <div key={b.label} style={{
                background: b.earned ? '#FFD70015' : '#0a0a0f',
                border:`1px solid ${b.earned ? '#FFD70030' : '#ffffff08'}`,
                borderRadius:'10px', padding:'14px', textAlign:'center',
                opacity: b.earned ? 1 : 0.4
              }}>
                <div style={{ fontSize:'1.8rem', marginBottom:'6px',
                  filter: b.earned ? 'none' : 'grayscale(100%)' }}>{b.icon}</div>
                <div style={{ fontSize:'0.72rem', color: b.earned ? '#FFD700' : '#555570',
                  fontWeight:'600' }}>{b.label}</div>
                <div style={{ fontSize:'0.65rem', color:'#555570', marginTop:'2px' }}>
                  {b.earned ? '✅ Earned' : '🔒 Locked'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* LOGOUT */}
        <button onClick={handleLogout}
          style={{ width:'100%', padding:'14px',
            background:'#FF174415', border:'1px solid #FF174430',
            color:'#FF1744', borderRadius:'12px', cursor:'pointer',
            fontWeight:'700', fontSize:'0.95rem' }}>
          🚪 Logout
        </button>
      </div>
    </div>
  )
}