import { useState, useEffect } from 'react'
import { auth, db } from '../firebase'
import { doc, updateDoc, increment } from 'firebase/firestore'
import { useNavigate } from 'react-router-dom'

const words = [
  { word: 'Ambiguous', meaning: 'Open to more than one interpretation', example: 'The message was ambiguous.', phonetic: '/æmˈbɪɡ.ju.əs/' },
  { word: 'Benevolent', meaning: 'Well meaning and kindly', example: 'A benevolent smile.', phonetic: '/bəˈnev.ə.lənt/' },
  { word: 'Candid', meaning: 'Truthful and straightforward', example: 'A candid opinion.', phonetic: '/ˈkæn.dɪd/' },
  { word: 'Diligent', meaning: 'Having or showing care in work', example: 'A diligent student.', phonetic: '/ˈdɪl.ɪ.dʒənt/' },
  { word: 'Eloquent', meaning: 'Fluent or persuasive in speaking', example: 'An eloquent speaker.', phonetic: '/ˈel.ə.kwənt/' },
  { word: 'Fervent', meaning: 'Having or displaying passionate intensity', example: 'A fervent supporter.', phonetic: '/ˈfɜː.vənt/' },
  { word: 'Gregarious', meaning: 'Fond of company, sociable', example: 'A gregarious personality.', phonetic: '/ɡrɪˈɡeə.ri.əs/' },
  { word: 'Humble', meaning: 'Having a modest view of oneself', example: 'Stay humble always.', phonetic: '/ˈhʌm.bəl/' },
  { word: 'Innovative', meaning: 'Featuring new methods or ideas', example: 'An innovative solution.', phonetic: '/ˈɪn.ə.veɪ.tɪv/' },
  { word: 'Jubilant', meaning: 'Feeling or expressing great happiness', example: 'The jubilant crowd cheered.', phonetic: '/ˈdʒuː.bɪ.lənt/' },
]

const grammarQuestions = [
  { q: 'She ___ to school every day.', options: ['go', 'goes', 'going', 'gone'], ans: 1 },
  { q: 'They ___ playing football now.', options: ['is', 'are', 'was', 'were'], ans: 1 },
  { q: 'I ___ seen that movie before.', options: ['have', 'has', 'had', 'having'], ans: 0 },
  { q: 'He ___ a doctor when he grows up.', options: ['want be', 'wants to be', 'wanting be', 'want to be'], ans: 1 },
  { q: 'The cat ___ on the mat.', options: ['sit', 'sits', 'sitting', 'sat'], ans: 1 },
]

export default function Learn() {
  const [tab, setTab] = useState('words')
  const [currentWord, setCurrentWord] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState([])
  const [unknown, setUnknown] = useState([])
  const [quizIdx, setQuizIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [quizDone, setQuizDone] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const navigate = useNavigate()

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.8
    window.speechSynthesis.speak(utterance)
  }

  const markKnown = async () => {
    setKnown([...known, currentWord])
    if (currentWord < words.length - 1) {
      setCurrentWord(currentWord + 1)
      setFlipped(false)
    }
    const uid = auth.currentUser?.uid
    if (uid) await updateDoc(doc(db, 'users', uid), {
      wordsLearned: increment(1), xp: increment(10)
    })
  }

  const markUnknown = () => {
    setUnknown([...unknown, currentWord])
    if (currentWord < words.length - 1) {
      setCurrentWord(currentWord + 1)
      setFlipped(false)
    }
  }

  const handleQuiz = (idx) => {
    setSelected(idx)
    if (idx === grammarQuestions[quizIdx].ans) setScore(score + 1)
    setTimeout(() => {
      if (quizIdx < grammarQuestions.length - 1) {
        setQuizIdx(quizIdx + 1)
        setSelected(null)
      } else setQuizDone(true)
    }, 1000)
  }

  const tabs = [
    { id: 'words', label: '📚 Flashcards' },
    { id: 'grammar', label: '✏️ Grammar' },
    { id: 'speaking', label: '🗣️ Speaking' },
    { id: 'fill', label: '🎯 Fill Blanks' },
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#E2E8F0' }}>
      {/* NAVBAR */}
      <nav style={{
        background:'#111118', borderBottom:'1px solid #ffffff08',
        padding:'14px 28px', display:'flex',
        justifyContent:'space-between', alignItems:'center'
      }}>
        <span onClick={() => navigate('/dashboard')} style={{
          fontWeight:'800', fontSize:'1.1rem', cursor:'pointer',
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
        <h1 style={{ fontSize:'1.5rem', fontWeight:'800', marginBottom:'8px' }}>
          📚 Learning Center
        </h1>
        <p style={{ color:'#555570', fontSize:'0.85rem', marginBottom:'24px' }}>
          Master English step by step 🚀
        </p>

        {/* TABS */}
        <div style={{
          display:'flex', gap:'8px', marginBottom:'28px',
          background:'#111118', padding:'6px', borderRadius:'12px'
        }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{
                flex:1, padding:'10px', border:'none', borderRadius:'8px',
                cursor:'pointer', fontWeight:'600', fontSize:'0.78rem',
                transition:'0.3s',
                background: tab === t.id ? '#6C63FF' : 'transparent',
                color: tab === t.id ? 'white' : '#555570'
              }}>{t.label}</button>
          ))}
        </div>

        {/* FLASHCARDS */}
        {tab === 'words' && (
          <div>
            <div style={{
              display:'flex', justifyContent:'space-between',
              marginBottom:'16px', fontSize:'0.82rem', color:'#555570'
            }}>
              <span>Word {currentWord + 1} of {words.length}</span>
              <span>✅ Known: {known.length} | ❌ Unknown: {unknown.length}</span>
            </div>

            {/* PROGRESS */}
            <div style={{ background:'#ffffff10', borderRadius:'10px',
              height:'6px', overflow:'hidden', marginBottom:'20px' }}>
              <div style={{
                height:'100%', background:'linear-gradient(90deg,#6C63FF,#00D4FF)',
                width:`${((currentWord) / words.length) * 100}%`, transition:'0.5s'
              }}/>
            </div>

            {/* CARD */}
            <div onClick={() => setFlipped(!flipped)} style={{
              background:'#111118', border:'1px solid #ffffff10',
              borderRadius:'20px', padding:'48px 32px', textAlign:'center',
              cursor:'pointer', minHeight:'220px',
              display:'flex', flexDirection:'column',
              alignItems:'center', justifyContent:'center',
              marginBottom:'20px', transition:'0.3s',
              borderColor: flipped ? '#6C63FF30' : '#ffffff10'
            }}>
              {!flipped ? (
                <>
                  <div style={{ fontSize:'0.75rem', color:'#6C63FF',
                    textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px' }}>
                    WORD
                  </div>
                  <div style={{ fontSize:'2.5rem', fontWeight:'800',
                    color:'white', marginBottom:'8px' }}>
                    {words[currentWord].word}
                  </div>
                  <div style={{ color:'#555570', fontSize:'0.85rem' }}>
                    {words[currentWord].phonetic}
                  </div>
                  <div style={{ marginTop:'16px', color:'#555570', fontSize:'0.8rem' }}>
                    👆 Tap to reveal meaning
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize:'0.75rem', color:'#00D4FF',
                    textTransform:'uppercase', letterSpacing:'2px', marginBottom:'12px' }}>
                    MEANING
                  </div>
                  <div style={{ fontSize:'1.2rem', color:'white',
                    marginBottom:'12px', fontWeight:'600' }}>
                    {words[currentWord].meaning}
                  </div>
                  <div style={{ background:'#ffffff08', borderRadius:'8px',
                    padding:'10px 16px', fontSize:'0.85rem',
                    color:'#00D4FF', fontStyle:'italic' }}>
                    "{words[currentWord].example}"
                  </div>
                </>
              )}
            </div>

            {/* BUTTONS */}
            <div style={{ display:'flex', gap:'12px', marginBottom:'16px' }}>
              <button onClick={markUnknown}
                style={{ flex:1, padding:'14px', background:'#FF174415',
                  border:'1px solid #FF174430', color:'#FF1744',
                  borderRadius:'12px', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' }}>
                ❌ Don't Know
              </button>
              <button onClick={() => speak(words[currentWord].word)}
                style={{ padding:'14px 20px', background:'#111118',
                  border:'1px solid #ffffff15', color:'#555570',
                  borderRadius:'12px', cursor:'pointer', fontSize:'1.1rem' }}>
                🔊
              </button>
              <button onClick={markKnown}
                style={{ flex:1, padding:'14px', background:'#00E67615',
                  border:'1px solid #00E67630', color:'#00E676',
                  borderRadius:'12px', cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' }}>
                ✅ I Know!
              </button>
            </div>

            {currentWord === words.length - 1 && (
              <div style={{ background:'linear-gradient(135deg,#6C63FF20,#00D4FF10)',
                border:'1px solid #6C63FF30', borderRadius:'14px',
                padding:'20px', textAlign:'center' }}>
                <div style={{ fontSize:'2rem', marginBottom:'8px' }}>🎉</div>
                <div style={{ fontWeight:'700', fontSize:'1.1rem' }}>Session Complete!</div>
                <div style={{ color:'#555570', marginTop:'4px', fontSize:'0.85rem' }}>
                  Known: {known.length} | Unknown: {unknown.length}
                </div>
              </div>
            )}
          </div>
        )}

        {/* GRAMMAR QUIZ */}
        {tab === 'grammar' && (
          <div>
            {!quizDone ? (
              <>
                <div style={{ marginBottom:'16px', display:'flex',
                  justifyContent:'space-between', fontSize:'0.82rem', color:'#555570' }}>
                  <span>Question {quizIdx + 1} of {grammarQuestions.length}</span>
                  <span>Score: {score}</span>
                </div>
                <div style={{ background:'#111118', border:'1px solid #ffffff10',
                  borderRadius:'16px', padding:'28px', marginBottom:'16px' }}>
                  <div style={{ fontSize:'1.1rem', fontWeight:'600',
                    color:'white', marginBottom:'24px' }}>
                    {grammarQuestions[quizIdx].q}
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                    {grammarQuestions[quizIdx].options.map((opt, i) => (
                      <button key={i} onClick={() => handleQuiz(i)}
                        disabled={selected !== null}
                        style={{
                          padding:'14px', borderRadius:'10px', cursor:'pointer',
                          fontWeight:'600', fontSize:'0.88rem', transition:'0.3s',
                          border: selected === null ? '1px solid #ffffff15' :
                            i === grammarQuestions[quizIdx].ans ? '1px solid #00E676' :
                            selected === i ? '1px solid #FF1744' : '1px solid #ffffff15',
                          background: selected === null ? '#0a0a0f' :
                            i === grammarQuestions[quizIdx].ans ? '#00E67615' :
                            selected === i ? '#FF174415' : '#0a0a0f',
                          color: selected === null ? '#E2E8F0' :
                            i === grammarQuestions[quizIdx].ans ? '#00E676' :
                            selected === i ? '#FF1744' : '#555570'
                        }}>{opt}</button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ textAlign:'center', padding:'40px 20px' }}>
                <div style={{ fontSize:'4rem', marginBottom:'16px' }}>
                  {score >= 4 ? '🏆' : score >= 2 ? '😊' : '💪'}
                </div>
                <div style={{ fontSize:'1.5rem', fontWeight:'800', marginBottom:'8px' }}>
                  {score}/{grammarQuestions.length} Correct!
                </div>
                <div style={{ color:'#555570', marginBottom:'24px' }}>
                  {score >= 4 ? 'Excellent work!' : score >= 2 ? 'Good effort!' : 'Keep practicing!'}
                </div>
                <button onClick={() => { setQuizIdx(0); setScore(0);
                  setQuizDone(false); setSelected(null) }}
                  style={{ padding:'12px 32px', background:'#6C63FF',
                    color:'white', border:'none', borderRadius:'10px',
                    cursor:'pointer', fontWeight:'600', fontSize:'0.9rem' }}>
                  Try Again 🔄
                </button>
              </div>
            )}
          </div>
        )}

        {/* SPEAKING */}
        {tab === 'speaking' && (
          <div>
            {[
              "Hello, my name is Nivetha and I am learning English.",
              "The weather today is quite pleasant and sunny.",
              "I enjoy reading books and learning new words every day.",
              "Practice makes perfect when learning a new language.",
            ].map((sentence, i) => (
              <div key={i} style={{ background:'#111118',
                border:'1px solid #ffffff10', borderRadius:'14px',
                padding:'20px', marginBottom:'12px' }}>
                <div style={{ fontSize:'0.95rem', color:'white',
                  marginBottom:'14px', lineHeight:'1.6' }}>
                  "{sentence}"
                </div>
                <div style={{ display:'flex', gap:'10px' }}>
                  <button onClick={() => speak(sentence)}
                    style={{ padding:'9px 20px', background:'#6C63FF15',
                      border:'1px solid #6C63FF30', color:'#6C63FF',
                      borderRadius:'8px', cursor:'pointer', fontSize:'0.82rem',
                      fontWeight:'600' }}>
                    🔊 Listen
                  </button>
                  <button onClick={() => {
                    const recognition = new (window.SpeechRecognition ||
                      window.webkitSpeechRecognition)()
                    recognition.lang = 'en-US'
                    recognition.start()
                    setSpeaking(true)
                    recognition.onresult = (e) => {
                      setSpeaking(false)
                      alert(`You said: "${e.results[0][0].transcript}"`)
                    }
                    recognition.onerror = () => setSpeaking(false)
                  }}
                    style={{ padding:'9px 20px', background:'#00E67615',
                      border:'1px solid #00E67630', color:'#00E676',
                      borderRadius:'8px', cursor:'pointer', fontSize:'0.82rem',
                      fontWeight:'600' }}>
                    {speaking ? '🔴 Listening...' : '🎤 Speak'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FILL BLANKS */}
        {tab === 'fill' && (
          <FillBlanks />
        )}
      </div>
    </div>
  )
}

function FillBlanks() {
  const questions = [
    { sentence: 'She ___ to the market yesterday.', options: ['go', 'went', 'goes', 'going'], ans: 1 },
    { sentence: 'They ___ best friends since childhood.', options: ['are', 'is', 'was', 'have been'], ans: 3 },
    { sentence: 'He ___ his homework before dinner.', options: ['finish', 'finished', 'finishing', 'finishes'], ans: 1 },
    { sentence: 'The sun ___ in the east.', options: ['rise', 'risen', 'rises', 'rising'], ans: 2 },
    { sentence: 'I ___ a cup of tea every morning.', options: ['drink', 'drinks', 'drank', 'drinking'], ans: 0 },
  ]
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const handle = (i) => {
    setSelected(i)
    if (i === questions[idx].ans) setScore(score + 1)
    setTimeout(() => {
      if (idx < questions.length - 1) { setIdx(idx + 1); setSelected(null) }
      else setDone(true)
    }, 1000)
  }

  if (done) return (
    <div style={{ textAlign:'center', padding:'40px' }}>
      <div style={{ fontSize:'3rem', marginBottom:'12px' }}>🎯</div>
      <div style={{ fontSize:'1.4rem', fontWeight:'800' }}>{score}/{questions.length} Correct!</div>
      <button onClick={() => { setIdx(0); setScore(0); setDone(false); setSelected(null) }}
        style={{ marginTop:'20px', padding:'12px 28px', background:'#6C63FF',
          color:'white', border:'none', borderRadius:'10px',
          cursor:'pointer', fontWeight:'600' }}>
        Try Again 🔄
      </button>
    </div>
  )

  return (
    <div>
      <div style={{ marginBottom:'16px', display:'flex',
        justifyContent:'space-between', fontSize:'0.82rem', color:'#555570' }}>
        <span>Question {idx + 1}/{questions.length}</span>
        <span>Score: {score}</span>
      </div>
      <div style={{ background:'#111118', border:'1px solid #ffffff10',
        borderRadius:'16px', padding:'28px', marginBottom:'14px' }}>
        <div style={{ fontSize:'1.1rem', fontWeight:'600',
          color:'white', marginBottom:'24px', lineHeight:'1.6' }}>
          {questions[idx].sentence}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
          {questions[idx].options.map((opt, i) => (
            <button key={i} onClick={() => handle(i)}
              disabled={selected !== null}
              style={{
                padding:'13px', borderRadius:'10px', cursor:'pointer',
                fontWeight:'600', fontSize:'0.88rem', transition:'0.3s',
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