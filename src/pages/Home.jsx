import { useState } from 'react'
import { auth, db } from '../firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { FcGoogle } from 'react-icons/fc'
import { FaEye, FaEyeSlash } from 'react-icons/fa'

export default function Home() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const createUserDoc = async (user, displayName) => {
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        name: displayName || user.displayName || 'Learner',
        email: user.email,
        xp: 0, streak: 0,
        lastLogin: new Date().toDateString(),
        level: 1, badges: [],
        wordsLearned: 0,
        createdAt: new Date().toISOString()
      })
    }
  }

  const handleEmail = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password)
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password)
        await createUserDoc(res.user, name)
      }
    } catch (err) {
      setError(err.message.replace('Firebase: ', '').replace(/\(.*\)/, ''))
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      const res = await signInWithPopup(auth, new GoogleAuthProvider())
      await createUserDoc(res.user, res.user.displayName)
    } catch (err) {
      setError('Google sign-in failed. Try again!')
    }
    setLoading(false)
  }

  const inputStyle = {
    width:'100%',
    padding:'12px 14px',
    background:'#0d0d1a',
    border:'1px solid #ffffff20',
    borderRadius:'10px',
    color:'#E2E8F0',
    fontSize:'0.9rem',
    outline:'none',
    boxSizing:'border-box'
  }

  return (
    <div style={{
      minHeight:'100vh',
      background:'linear-gradient(135deg,#0a0a0f 0%,#1a0a2e 50%,#0a0a0f 100%)',
      display:'flex',
      alignItems:'center',
      justifyContent:'center',
      padding:'20px'
    }}>
      {/* BG BLOBS */}
      <div style={{position:'fixed',top:'-100px',right:'-100px',width:'350px',
        height:'350px',borderRadius:'50%',background:'#6C63FF08',pointerEvents:'none'}}/>
      <div style={{position:'fixed',bottom:'-100px',left:'-100px',width:'280px',
        height:'280px',borderRadius:'50%',background:'#00D4FF08',pointerEvents:'none'}}/>

      <div style={{width:'100%',maxWidth:'420px'}}>

        {/* LOGO */}
        <div style={{textAlign:'center',marginBottom:'28px'}}>
          <div style={{
            width:'60px',height:'60px',borderRadius:'16px',
            background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
            display:'flex',alignItems:'center',justifyContent:'center',
            fontSize:'1.6rem',margin:'0 auto 10px'
          }}>🗣️</div>
          <h1 style={{
            fontSize:'1.8rem',fontWeight:'800',
            background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
            WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
            marginBottom:'4px'
          }}>LinguaLearn</h1>
          <p style={{color:'#555570',fontSize:'0.85rem'}}>
            Master English. Build Confidence. 🚀
          </p>
        </div>

        {/* CARD */}
        <div style={{
          background:'#111118',
          border:'1px solid #ffffff10',
          borderRadius:'20px',
          padding:'28px'
        }}>
          {/* TABS */}
          <div style={{
            display:'flex',background:'#0a0a0f',
            borderRadius:'10px',padding:'4px',marginBottom:'24px'
          }}>
            {['Login','Sign Up'].map((tab,i) => (
              <button key={tab}
                onClick={() => {setIsLogin(i===0); setError('')}}
                style={{
                  flex:1,padding:'10px',border:'none',
                  borderRadius:'8px',cursor:'pointer',
                  fontWeight:'600',fontSize:'0.88rem',transition:'0.3s',
                  background: isLogin===(i===0) ? '#6C63FF' : 'transparent',
                  color: isLogin===(i===0) ? 'white' : '#555570'
                }}>
                {tab}
              </button>
            ))}
          </div>

          <form onSubmit={handleEmail}>
            {!isLogin && (
              <div style={{marginBottom:'14px'}}>
                <label style={{
                  fontSize:'0.72rem',color:'#555570',
                  textTransform:'uppercase',letterSpacing:'1px',
                  display:'block',marginBottom:'6px'
                }}>Full Name</label>
                <input
                  value={name}
                  onChange={e=>setName(e.target.value)}
                  placeholder="Your name"
                  style={inputStyle}/>
              </div>
            )}

            <div style={{marginBottom:'14px'}}>
              <label style={{
                fontSize:'0.72rem',color:'#555570',
                textTransform:'uppercase',letterSpacing:'1px',
                display:'block',marginBottom:'6px'
              }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={e=>setEmail(e.target.value)}
                placeholder="your@email.com"
                style={inputStyle}/>
            </div>

            <div style={{marginBottom:'20px'}}>
              <label style={{
                fontSize:'0.72rem',color:'#555570',
                textTransform:'uppercase',letterSpacing:'1px',
                display:'block',marginBottom:'6px'
              }}>Password</label>
              <div style={{position:'relative',width:'100%'}}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e=>setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{...inputStyle, paddingRight:'44px'}}/>
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position:'absolute',right:'12px',top:'50%',
                    transform:'translateY(-50%)',
                    background:'none',border:'none',
                    color:'#555570',cursor:'pointer',
                    fontSize:'1rem',padding:'0',
                    display:'flex',alignItems:'center'
                  }}>
                  {showPass ? <FaEyeSlash/> : <FaEye/>}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                background:'#FF174415',border:'1px solid #FF174430',
                borderRadius:'8px',padding:'10px 14px',
                marginBottom:'14px',color:'#FF1744',fontSize:'0.82rem'
              }}>⚠️ {error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width:'100%',padding:'13px',
                background:'linear-gradient(135deg,#6C63FF,#00D4FF)',
                color:'white',border:'none',borderRadius:'10px',
                fontSize:'0.95rem',fontWeight:'700',cursor:'pointer',
                opacity: loading ? 0.7 : 1,
                boxSizing:'border-box'
              }}>
              {loading ? '...' : isLogin ? '🚀 Login' : '✨ Create Account'}
            </button>
          </form>

          {/* DIVIDER */}
          <div style={{
            display:'flex',alignItems:'center',
            gap:'12px',margin:'20px 0'
          }}>
            <div style={{flex:1,height:'1px',background:'#ffffff10'}}/>
            <span style={{color:'#555570',fontSize:'0.78rem'}}>or continue with</span>
            <div style={{flex:1,height:'1px',background:'#ffffff10'}}/>
          </div>

          {/* GOOGLE */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            style={{
              width:'100%',padding:'12px',
              background:'#0a0a0f',
              border:'1px solid #ffffff15',
              borderRadius:'10px',color:'#E2E8F0',
              fontSize:'0.88rem',fontWeight:'600',
              cursor:'pointer',
              display:'flex',alignItems:'center',
              justifyContent:'center',gap:'10px',
              boxSizing:'border-box'
            }}>
            <FcGoogle size={20}/> Continue with Google
          </button>

          {/* FEATURES */}
          <div style={{
            display:'grid',gridTemplateColumns:'1fr 1fr 1fr',
            gap:'10px',marginTop:'20px'
          }}>
            {[
              {icon:'🎯',text:'Daily Goals'},
              {icon:'🏆',text:'Leaderboard'},
              {icon:'🤖',text:'AI Coach'}
            ].map(f => (
              <div key={f.text} style={{
                background:'#0a0a0f',borderRadius:'8px',
                padding:'10px',textAlign:'center'
              }}>
                <div style={{fontSize:'1.2rem'}}>{f.icon}</div>
                <div style={{
                  fontSize:'0.68rem',color:'#555570',marginTop:'3px'
                }}>{f.text}</div>
              </div>
            ))}
          </div>
        </div>

        <p style={{
          textAlign:'center',color:'#555570',
          fontSize:'0.72rem',marginTop:'14px'
        }}>
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  )
}