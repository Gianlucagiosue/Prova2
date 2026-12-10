import { useState } from 'react'
import api from '../api'

// Un assistente che risponde a domande sui propri task.
// La "memoria" della conversazione è l'array messages, nello stato del
// componente: a ogni domanda lo mandiamo tutto al server.
export default function Chat2() {
  const [messages, setMessages] = useState([]) // [{ role: 'user' | 'assistant', content: '...' }]
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    // Aggiungo la domanda alla conversazione e la mostro subito.
    const conversazione = [...messages, { role: 'user', content: text }]
    setMessages(conversazione)
    setText('')
    setLoading(true)

    try {
      // Mando solo gli ultimi 10 messaggi: il server non ne accetta di più,
      // e ogni messaggio in più rende la richiesta più lunga e più lenta.
      const json = await api.post('/ai/chat', { messages: conversazione.slice(-10) })
      setMessages([...conversazione, { role: 'assistant', content: json.reply }])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>Assistente</h1>
      <p>Fai una domanda sui tuoi task, per esempio: "cosa devo fare questa settimana?"</p>

      <div className="chat">
        {messages.map((m, i) => (
          <p key={i} className={`msg ${m.role}`}>{m.content}</p>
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
          placeholder="Scrivi una domanda"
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
