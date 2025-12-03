import { useState, useEffect } from 'react'

function App() {
    const [step, setStep] = useState('welcome') // welcome, form, spinning, result
    const [rollNo, setRollNo] = useState('')
    const [email, setEmail] = useState('')
    const [topic, setTopic] = useState(null)
    const [error, setError] = useState('')
    const [stats, setStats] = useState({ available: 0, total: 67 })

    useEffect(() => {
        fetch('/api/stats')
            .then(res => res.json())
            .then(data => setStats(data))
            .catch(err => console.error('Failed to fetch stats', err))
    }, [])

    const handleStart = () => setStep('form')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!rollNo || rollNo < 1 || rollNo > 67) {
            setError('Please enter a valid Roll Number (1-67).')
            return
        }
        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address.')
            return
        }

        setStep('spinning')

        try {
            const res = await fetch('/api/assign', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rollNo, email })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.error || 'Assignment failed')
            }

            // Simulate spin delay
            setTimeout(() => {
                setTopic(data.topic)
                setStep('result')
            }, 3000)

        } catch (err) {
            setStep('form')
            setError(err.message)
        }
    }

    return (
        <div className="container">
            <div className="game-show-card">
                <h1 className="title">DSA Topic Wheel</h1>

                {step === 'welcome' && (
                    <div className="step-welcome">
                        <p className="host-text">"Welcome! I'm here to assign you a random topic fairly. Ready to spin?"</p>
                        <div className="stats-badge">
                            {stats.available} topics remaining out of {stats.total}
                        </div>
                        <button onClick={handleStart} className="btn-primary">Let's Spin!</button>
                    </div>
                )}

                {step === 'form' && (
                    <form onSubmit={handleSubmit} className="step-form">
                        <div className="input-group">
                            <label>What's your roll number (1-67)?</label>
                            <input
                                type="number"
                                value={rollNo}
                                onChange={e => setRollNo(e.target.value)}
                                min="1"
                                max="67"
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label>Great! Now, your email address?</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        {error && <p className="error-msg">{error}</p>}
                        <button type="submit" className="btn-primary">Spin the Wheel!</button>
                    </form>
                )}

                {step === 'spinning' && (
                    <div className="step-spinning">
                        <div className="wheel-spinner">🎡</div>
                        <p className="host-text">Spinning the wheel...</p>
                    </div>
                )}

                {step === 'result' && (
                    <div className="step-result">
                        <p className="host-text">It landed on...</p>
                        <h2 className="topic-reveal">{topic}</h2>
                        <p className="congrats-text">Congrats, that's your presentation topic!</p>
                        <p className="email-note">I've sent a confirmation to {email}.</p>
                        <button onClick={() => window.location.reload()} className="btn-secondary">Done</button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default App
