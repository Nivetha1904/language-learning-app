import { useEffect, useState } from 'react'
import { auth, db } from '../firebase'
import { signOut } from 'firebase/auth'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [userData, setUserData] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const u = auth.currentUser
    if (!u) return
    setUser(u)
    fetchUser(u.uid)
    updateStreak(u.uid)
  }, [])

  const fetchUser = async (uid) => {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists()) setUserData(snap.data())
  }

  const updateStreak = async (uid) => {
    const snap = await getDoc(doc(db, 'users', uid))
    if (!snap.exists()) return
    const data = snap.data()
    const today = new Date().toDateString()
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    if (data.lastLogin === today) return
    const newStreak = data.lastLogin === yesterday.toDateString() ? data.streak + 1 : 1
    await updateDoc(doc(db, 'users', uid), {
      streak: newStreak, lastLogin: today
    })
  }

  const handleLogout = async () => {
    await signOut(auth)
    navigate('/')
  }

  const stats = [
    { icon: '⚡', label: 'XP Points', value: userData?.xp || 0, color: '#FFD700' },
    { icon: '🔥', label: 'Day Streak', value: userData?.streak || 0, color: '#FF6B35' },
    { icon: '📚', label: 'Words Learned', value: userData?.wordsLearned || 0, color: '#6C63FF' },
    { icon: '⭐', label: 'Level', value: userData?.level || 1, color: '#00D4FF' },
  ]

  const quickActions = [
    { icon: '📖', label: 'Daily Words', desc: '5 new words today', path: '/learn', color: '#6C63FF' },
    { icon: '🎮', label: 'Play Games', desc: 'Word matching fun', path: '/games', color: '#00D4FF' },
    { icon: '🎯', label: 'Grammar Quiz', desc: '10 MCQ questions', path: '/learn', color: '#00E676' },
    { icon: '🗣️', label: 'Speaking', desc: 'Practice pronunciation', path: '/learn', color: '#FFD700' },
  ]

  const tips = [
    "Practice 15 mins daily beats 2 hours weekly! 🧠",
    "Learn words in context, not isolation! 📖",
    "Speaking out loud boosts memory by 50%! 🗣️",
    "Review yesterday's words before new ones! 🔄"
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#E2E8F0' }}>
      {/* NAVBAR */}
      <nav style={{
        background:'#111118', borderBottom:'1px solid #ffffff08',
        padding:'14px 28px', display:'flex',
        justifyContent:'space-between', alignItems:'center',
        position:'sticky', top:0, zIndex:100
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <span style={{ fontSize:'1.5rem' }}>🗣️</span>
          <span style={{
            fontWeight:'800', fontSize:'1.2rem',
            background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
          }}>LinguaLearn</span>
        </div>
        <div style={{ display:'flex', gap:'8px' }}>
          {[
            { label:'Learn', path:'/learn' },
            { label:'Games', path:'/games' },
            { label:'Profile', path:'/profile' }
          ].map(item => (
            <button key={item.label} onClick={() => navigate(item.path)}
              style={{ background:'none', border:'1px solid #ffffff15',
                color:'#555570', padding:'7px 16px', borderRadius:'8px',
                cursor:'pointer', fontSize:'0.82rem' }}>
              {item.label}
            </button>
          ))}
          <button onClick={handleLogout}
            style={{ background:'#FF174415', border:'1px solid #FF174430',
              color:'#FF1744', padding:'7px 16px', borderRadius:'8px',
              cursor:'pointer', fontSize:'0.82rem' }}>
            Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'28px 20px' }}>
        {/* GREETING */}
        <div style={{ marginBottom:'28px' }}>
          <h1 style={{ fontSize:'1.6rem', fontWeight:'800' }}>
            Good Day, <span style={{
              background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'
            }}>{userData?.name || 'Learner'}</span>! 👋
          </h1>
          <p style={{ color:'#555570', marginTop:'4px', fontSize:'0.88rem' }}>
            {tips[Math.floor(Math.random() * tips.length)]}
          </p>
        </div>

        {/* STATS */}
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          gap:'14px', marginBottom:'24px'
        }}>
          {stats.map(s => (
            <div key={s.label} style={{
              background:'#111118', border:'1px solid #ffffff08',
              borderRadius:'14px', padding:'20px', textAlign:'center',
              position:'relative', overflow:'hidden'
            }}>
              <div style={{
                position:'absolute', top:0, left:0, right:0, height:'3px',
                background:`linear-gradient(90deg,${s.color},transparent)`
              }}/>
              <div style={{ fontSize:'1.8rem', marginBottom:'8px' }}>{s.icon}</div>
              <div style={{ fontSize:'1.8rem', fontWeight:'800', color:s.color }}>{s.value}</div>
              <div style={{ fontSize:'0.72rem', color:'#555570', marginTop:'4px',
                textTransform:'uppercase', letterSpacing:'1px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* DAILY GOAL */}
        <div style={{
          background:'#111118', border:'1px solid #ffffff08',
          borderRadius:'16px', padding:'20px', marginBottom:'24px'
        }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'10px' }}>
            <h3 style={{ fontSize:'0.95rem', fontWeight:'600' }}>
              🎯 Daily Goal Progress
            </h3>
            <span style={{ fontSize:'0.82rem', color:'#6C63FF' }}>
              {Math.min(userData?.wordsLearned || 0, 5)}/5 words
            </span>
          </div>
          <div style={{ background:'#ffffff10', borderRadius:'10px', height:'10px', overflow:'hidden' }}>
            <div style={{
              height:'100%', borderRadius:'10px',
              background:'linear-gradient(90deg,#6C63FF,#00D4FF)',
              width:`${Math.min(((userData?.wordsLearned || 0) / 5) * 100, 100)}%`,
              transition:'width 1s ease'
            }}/>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <h2 style={{ fontSize:'1rem', fontWeight:'700', marginBottom:'14px' }}>
          ⚡ Quick Actions
        </h2>
        <div style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          gap:'14px', marginBottom:'24px'
        }}>
          {quickActions.map(a => (
            <div key={a.label} onClick={() => navigate(a.path)}
              style={{
                background:'#111118', border:'1px solid #ffffff08',
                borderRadius:'14px', padding:'20px', cursor:'pointer',
                transition:'0.3s'
              }}
              onMouseOver={e => e.currentTarget.style.borderColor = a.color + '50'}
              onMouseOut={e => e.currentTarget.style.borderColor = '#ffffff08'}>
              <div style={{ fontSize:'2rem', marginBottom:'10px' }}>{a.icon}</div>
              <div style={{ fontWeight:'700', fontSize:'0.9rem', color:'white' }}>{a.label}</div>
              <div style={{ fontSize:'0.75rem', color:'#555570', marginTop:'4px' }}>{a.desc}</div>
            </div>
          ))}
        </div>

        {/* WORD OF DAY */}
        <div style={{
          background:'linear-gradient(135deg,#6C63FF20,#00D4FF10)',
          border:'1px solid #6C63FF30', borderRadius:'16px', padding:'24px'
        }}>
          <div style={{ fontSize:'0.75rem', color:'#6C63FF',
            textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>
            ✨ Word of the Day
          </div>
          <div style={{ fontSize:'2rem', fontWeight:'800', color:'white', marginBottom:'6px' }}>
            Perseverance
          </div>
          <div style={{ color:'#555570', fontSize:'0.88rem', marginBottom:'8px' }}>
            /ˌpɜː.sɪˈvɪər.əns/ • noun
          </div>
          <div style={{ color:'#E2E8F0', fontSize:'0.9rem', marginBottom:'12px' }}>
            Continued effort despite difficulty or delay in achieving success.
          </div>
          <div style={{
            background:'#ffffff08', borderRadius:'8px',
            padding:'10px 14px', fontSize:'0.85rem', color:'#00D4FF',
            fontStyle:'italic'
          }}>
            "Her perseverance in learning English paid off beautifully."
          </div>
        </div>
      </div>
    </div>
  )
}