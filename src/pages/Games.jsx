import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth, db } from '../firebase'
import { doc, updateDoc, increment } from 'firebase/firestore'

const wordPairs = [
  { word: 'Happy', meaning: 'Feeling joy' },
  { word: 'Brave', meaning: 'Showing courage' },
  { word: 'Clever', meaning: 'Quick to understand' },
  { word: 'Calm', meaning: 'Free from agitation' },
  { word: 'Eager', meaning: 'Wanting strongly' },
  { word: 'Gentle', meaning: 'Mild and kind' },
]

export default function Games() {
  const [game, setGame] = useState(null)
  const navigate = useNavigate()

  const games = [
    { id: 'match', icon: '🎯', title: 'Word Match', desc: 'Match words with meanings', color: '#6C63FF' },
    { id: 'spell', icon: '✏️', title: 'Spell It!', desc: 'Spell the word correctly', color: '#00D4FF' },
    { id: 'speed', icon: '⚡', title: 'Speed Quiz', desc: 'Answer as fast as you can', color: '#FFD700' },
    { id: 'memory', icon: '🧠', title: 'Memory Game', desc: 'Find matching pairs', color: '#00E676' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#E2E8F0' }}>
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
        <button onClick={() => game ? setGame(null) : navigate('/dashboard')}
          style={{ background:'none', border:'1px solid #ffffff15',
            color:'#555570', padding:'7px 16px', borderRadius:'8px', cursor:'pointer' }}>
          {game ? '← Games' : '← Dashboard'}
        </button>
      </nav>

      <div style={{ maxWidth:'800px', margin:'0 auto', padding:'28px 20px' }}>
        {!game ? (
          <>
            <h1 style={{ fontSize:'1.5rem', fontWeight:'800', marginBottom:'8px' }}>
              🎮 Game Zone
            </h1>
            <p style={{ color:'#555570', fontSize:'0.85rem', marginBottom:'28px' }}>
              Learn English through fun games! 🚀
            </p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
              {games.map(g => (
                <div key={g.id} onClick={() => setGame(g.id)}
                  style={{
                    background:'#111118', border:'1px solid #ffffff08',
                    borderRadius:'16px', padding:'28px', cursor:'pointer',
                    transition:'0.3s', position:'relative', overflow:'hidden'
                  }}
                  onMouseOver={e => e.currentTarget.style.borderColor = g.color + '40'}
                  onMouseOut={e => e.currentTarget.style.borderColor = '#ffffff08'}>
                  <div style={{
                    position:'absolute', top:0, left:0, right:0, height:'3px',
                    background:`linear-gradient(90deg,${g.color},transparent)`
                  }}/>
                  <div style={{ fontSize:'2.5rem', marginBottom:'12px' }}>{g.icon}</div>
                  <div style={{ fontWeight:'700', fontSize:'1rem',
                    color:'white', marginBottom:'6px' }}>{g.title}</div>
                  <div style={{ fontSize:'0.78rem', color:'#555570' }}>{g.desc}</div>
                  <div style={{ marginTop:'16px', display:'inline-block',
                    padding:'6px 14px', background: g.color + '20',
                    borderRadius:'20px', fontSize:'0.75rem',
                    color: g.color, fontWeight:'600' }}>
                    Play Now →
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : game === 'match' ? (
          <MatchGame onBack={() => setGame(null)} />
        ) : game === 'spell' ? (
          <SpellGame onBack={() => setGame(null)} />
        ) : game === 'speed' ? (
          <SpeedGame onBack={() => setGame(null)} />
        ) : (
          <MemoryGame onBack={() => setGame(null)} />
        )}
      </div>
    </div>
  )
}

// WORD MATCH GAME
function MatchGame({ onBack }) {
  const [selected, setSelected] = useState([])
  const [matched, setMatched] = useState([])
  const [attempts, setAttempts] = useState(0)

  const items = [
    ...wordPairs.slice(0,4).map(p => ({ id: p.word, text: p.word, type: 'word' })),
    ...wordPairs.slice(0,4).map(p => ({ id: p.word, text: p.meaning, type: 'meaning' }))
  ].sort(() => Math.random() - 0.5)

  const handleSelect = (item) => {
    if (matched.includes(item.id)) return
    if (selected.length === 0) {
      setSelected([item])
    } else if (selected.length === 1) {
      setAttempts(attempts + 1)
      if (selected[0].id === item.id && selected[0].type !== item.type) {
        setMatched([...matched, item.id])
        setSelected([])
      } else {
        setTimeout(() => setSelected([]), 800)
        setSelected([...selected, item])
      }
    }
  }

  const done = matched.length === 4

  return (
    <div>
      <h2 style={{ fontSize:'1.3rem', fontWeight:'800', marginBottom:'8px' }}>🎯 Word Match</h2>
      <p style={{ color:'#555570', fontSize:'0.82rem', marginBottom:'20px' }}>
        Match each word with its meaning! Attempts: {attempts}
      </p>
      {done && (
        <div style={{ background:'linear-gradient(135deg,#6C63FF20,#00D4FF10)',
          border:'1px solid #6C63FF30', borderRadius:'12px',
          padding:'16px', textAlign:'center', marginBottom:'20px' }}>
          🎉 All matched in {attempts} attempts! +50 XP
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
        {items.map((item, i) => (
          <button key={i} onClick={() => handleSelect(item)}
            style={{
              padding:'16px', borderRadius:'10px', cursor:'pointer',
              fontWeight:'600', fontSize:'0.85rem', transition:'0.3s',
              textAlign:'center', border:'1px solid',
              borderColor: matched.includes(item.id) ? '#00E676' :
                selected.find(s => s.text === item.text) ? '#6C63FF' : '#ffffff15',
              background: matched.includes(item.id) ? '#00E67615' :
                selected.find(s => s.text === item.text) ? '#6C63FF20' : '#111118',
              color: matched.includes(item.id) ? '#00E676' :
                selected.find(s => s.text === item.text) ? '#6C63FF' : '#E2E8F0'
            }}>{item.text}</button>
        ))}
      </div>
    </div>
  )
}

// SPELL GAME
function SpellGame({ onBack }) {
  const words = ['Ambiguous', 'Benevolent', 'Diligent', 'Eloquent', 'Fervent']
  const [idx, setIdx] = useState(0)
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [score, setScore] = useState(0)

  const speak = (text) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'; u.rate = 0.7
    window.speechSynthesis.speak(u)
  }

  const check = () => {
    const correct = input.trim().toLowerCase() === words[idx].toLowerCase()
    setResult(correct)
    if (correct) setScore(score + 1)
    setTimeout(() => {
      if (idx < words.length - 1) { setIdx(idx + 1); setInput(''); setResult(null) }
    }, 1500)
  }

  return (
    <div>
      <h2 style={{ fontSize:'1.3rem', fontWeight:'800', marginBottom:'8px' }}>✏️ Spell It!</h2>
      <p style={{ color:'#555570', fontSize:'0.82rem', marginBottom:'24px' }}>
        Listen and spell the word correctly! Score: {score}/{words.length}
      </p>
      <div style={{ background:'#111118', border:'1px solid #ffffff10',
        borderRadius:'16px', padding:'32px', textAlign:'center' }}>
        <div style={{ fontSize:'1rem', color:'#555570', marginBottom:'16px' }}>
          Word {idx + 1} of {words.length}
        </div>
        <button onClick={() => speak(words[idx])}
          style={{ padding:'14px 32px', background:'#6C63FF',
            color:'white', border:'none', borderRadius:'10px',
            cursor:'pointer', fontWeight:'700', fontSize:'1rem',
            marginBottom:'24px' }}>
          🔊 Listen
        </button>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && check()}
          placeholder="Type the word..."
          style={{ width:'100%', padding:'14px', background:'#0a0a0f',
            border:`1px solid ${result === null ? '#ffffff15' : result ? '#00E676' : '#FF1744'}`,
            borderRadius:'10px', color:'#E2E8F0', fontSize:'1rem',
            textAlign:'center', outline:'none', marginBottom:'16px' }}/>
        {result !== null && (
          <div style={{ marginBottom:'16px', fontWeight:'700',
            color: result ? '#00E676' : '#FF1744' }}>
            {result ? '✅ Correct!' : `❌ It was: ${words[idx]}`}
          </div>
        )}
        <button onClick={check}
          style={{ padding:'12px 32px', background:'#6C63FF',
            color:'white', border:'none', borderRadius:'10px',
            cursor:'pointer', fontWeight:'600' }}>
          Check ✓
        </button>
      </div>
    </div>
  )
}

// SPEED QUIZ
function SpeedGame({ onBack }) {
  const questions = [
    { q: 'What does "Happy" mean?', options: ['Sad', 'Joyful', 'Angry', 'Tired'], ans: 1 },
    { q: 'What does "Brave" mean?', options: ['Fearful', 'Lazy', 'Courageous', 'Weak'], ans: 2 },
    { q: 'What does "Clever" mean?', options: ['Dull', 'Smart', 'Slow', 'Tired'], ans: 1 },
    { q: 'What does "Calm" mean?', options: ['Excited', 'Angry', 'Peaceful', 'Loud'], ans: 2 },
    { q: 'What does "Eager" mean?', options: ['Bored', 'Lazy', 'Keen', 'Tired'], ans: 2 },
  ]
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [selected, setSelected] = useState(null)
  const [timeLeft, setTimeLeft] = useState(10)

  useState(() => {
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (idx < questions.length - 1) { setIdx(i => i + 1); return 10 }
          else { setDone(true); clearInterval(t); return 0 }
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const handle = (i) => {
    setSelected(i)
    if (i === questions[idx].ans) setScore(score + 1)
    setTimeout(() => {
      if (idx < questions.length - 1) { setIdx(idx + 1); setSelected(null); setTimeLeft(10) }
      else setDone(true)
    }, 800)
  }

  if (done) return (
    <div style={{ textAlign:'center', padding:'40px' }}>
      <div style={{ fontSize:'3rem', marginBottom:'12px' }}>⚡</div>
      <div style={{ fontSize:'1.4rem', fontWeight:'800' }}>{score}/{questions.length} Correct!</div>
      <button onClick={() => { setIdx(0); setScore(0); setDone(false); setSelected(null); setTimeLeft(10) }}
        style={{ marginTop:'20px', padding:'12px 28px', background:'#FFD700',
          color:'#000', border:'none', borderRadius:'10px',
          cursor:'pointer', fontWeight:'700' }}>
        Play Again ⚡
      </button>
    </div>
  )

  return (
    <div>
      <h2 style={{ fontSize:'1.3rem', fontWeight:'800', marginBottom:'16px' }}>⚡ Speed Quiz</h2>
      <div style={{ display:'flex', justifyContent:'space-between',
        marginBottom:'16px', fontSize:'0.82rem' }}>
        <span style={{ color:'#555570' }}>Q {idx + 1}/{questions.length}</span>
        <span style={{ color: timeLeft <= 3 ? '#FF1744' : '#FFD700',
          fontWeight:'700' }}>⏱ {timeLeft}s</span>
      </div>
      <div style={{ background:'#FFD70020', borderRadius:'6px',
        height:'6px', marginBottom:'20px', overflow:'hidden' }}>
        <div style={{ height:'100%', background:'#FFD700',
          width:`${(timeLeft/10)*100}%`, transition:'1s linear' }}/>
      </div>
      <div style={{ background:'#111118', border:'1px solid #ffffff10',
        borderRadius:'16px', padding:'24px', marginBottom:'16px' }}>
        <div style={{ fontSize:'1.05rem', fontWeight:'600',
          color:'white', marginBottom:'20px' }}>{questions[idx].q}</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
          {questions[idx].options.map((opt, i) => (
            <button key={i} onClick={() => handle(i)}
              disabled={selected !== null}
              style={{
                padding:'13px', borderRadius:'10px', cursor:'pointer',
                fontWeight:'600', fontSize:'0.88rem',
                border: selected === null ? '1px solid #ffffff15' :
                  i === questions[idx].ans ? '1px solid #00E676' :
                  selected === i ? '1px solid #FF1744' : '1px solid #ffffff15',
                background: selected === null ? '#0a0a0f' :
                  i === questions[idx].ans ? '#00E67615' :
                  selected === i ? '#FF174415' : '#0a0a0f',
                color: selected === null ? '#E2E8F0' :
                  i === questions[idx].ans ? '#00E676' :
                  selected === i ? '#FF1744' : '#555570'
              }}>{opt}</button>
          ))}
        </div>
      </div>
    </div>
  )
}

// MEMORY GAME
function MemoryGame({ onBack }) {
  const pairs = ['🍎', '🐶', '🌟', '🎵', '🏆', '🌈']
  const cards = [...pairs, ...pairs].sort(() => Math.random() - 0.5)
    .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))

  const [cardState, setCardState] = useState(cards)
  const [flipped, setFlipped] = useState([])
  const [moves, setMoves] = useState(0)
  const [matches, setMatches] = useState(0)

  const handleCard = (id) => {
    const card = cardState[id]
    if (card.matched || card.flipped || flipped.length === 2) return

    const newCards = [...cardState]
    newCards[id] = { ...card, flipped: true }
    setCardState(newCards)
    const newFlipped = [...flipped, id]
    setFlipped(newFlipped)

    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      const [a, b] = newFlipped
      if (cardState[a].emoji === card.emoji) {
        newCards[a].matched = true
        newCards[id].matched = true
        setCardState([...newCards])
        setMatches(m => m + 1)
        setFlipped([])
      } else {
        setTimeout(() => {
          newCards[a].flipped = false
          newCards[id].flipped = false
          setCardState([...newCards])
          setFlipped([])
        }, 1000)
      }
    }
  }

  return (
    <div>
      <h2 style={{ fontSize:'1.3rem', fontWeight:'800', marginBottom:'8px' }}>🧠 Memory Game</h2>
      <div style={{ display:'flex', justifyContent:'space-between',
        marginBottom:'20px', fontSize:'0.82rem', color:'#555570' }}>
        <span>Moves: {moves}</span>
        <span>Matches: {matches}/{pairs.length}</span>
      </div>
      {matches === pairs.length && (
        <div style={{ background:'#00E67615', border:'1px solid #00E67630',
          borderRadius:'12px', padding:'14px', textAlign:'center',
          marginBottom:'16px', fontWeight:'700', color:'#00E676' }}>
          🎉 Completed in {moves} moves!
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'10px' }}>
        {cardState.map((card) => (
          <div key={card.id} onClick={() => handleCard(card.id)}
            style={{
              height:'70px', borderRadius:'10px', cursor:'pointer',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:'1.8rem', transition:'0.3s',
              background: card.flipped || card.matched ? '#111118' : '#6C63FF',
              border:`1px solid ${card.matched ? '#00E676' : '#ffffff15'}`,
            }}>
            {card.flipped || card.matched ? card.emoji : '?'}
          </div>
        ))}
      </div>
    </div>
  )
}