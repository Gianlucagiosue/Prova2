import { useState } from 'react'
import api from '../api'

// Assistente che può anche agire: creare task e segnarli come fatti.
// Funziona come Chat.jsx; in più mostra le azioni eseguite dal server.
export default function AgentChat() {
  const [messages, setMessages] = useState([]) // [{ role, content, actions? }]
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    const conversazione = [...messages, { role: 'user', content: text }]
    setMessages(conversazione)
    setText('')
    setLoading(true)

    try {
      // Al server mandiamo solo role e content: le azioni servono solo alla pagina.
      const daInviare = conversazione
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }))
      const json = await api.post('/ai/agent', { messages: daInviare })
      setMessages([
        ...conversazione,
        { role: 'assistant', content: json.reply, actions: json.actions },
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>Agente</h1>
      <p>Chiedi di creare un task o di segnarne uno come fatto, per esempio: "aggiungi: chiamare il dentista venerdì".</p>

      <div className="chat">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            {m.content}
            {m.actions && m.actions.length > 0 && (
              <ul className="azioni">
                {m.actions.map((a, j) => (
                  <li key={j}>{a}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {loading && <p className="msg assistant">…</p>}
      </div>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="chat-form">
        <input
          type="text"
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          placeholder="Scrivi una richiesta"
        />
        <button type="submit" disabled={loading || text.trim() === ''}>
          Invia
        </button>
      </form>

      {messages.length > 0 && (
        <button type="button" className="link-btn" onClick={() => setMessages([])}>
          Nuova conversazione
        </button>
      )}
    </div>
  )
}
