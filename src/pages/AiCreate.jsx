import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

// Crea dei task a partire da una frase scritta a parole.
// Il client manda SOLO il testo dell'utente: le istruzioni per il modello
// e la chiave stanno sul server.
export default function AiCreate() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const json = await api.post('/ai/parse-tasks', { text })
      navigate('/', { state: { flash: `Creati ${json.data.length} task dal testo.` } })
    } catch (err) {
      // api.js mette in err.message il messaggio mandato da Laravel.
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h1>Crea task da testo</h1>
      <p>Scrivi a parole cosa devi fare: li trasformo in task.</p>
      <form onSubmit={handleSubmit}>
        <label>
          Testo
          <textarea
            value={text}
            rows={4}
            onChange={(e) => setText(e.target.value)}
            placeholder="Es. entro domani faccio la torta, studio francese e telefono alla mamma"
          />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="submit" disabled={loading || text.trim() === ''}>
            {loading ? 'Elaboro…' : 'Crea task'}
          </button>
          <button type="button" className="link-btn" onClick={() => navigate('/')}>
            Annulla
          </button>
        </div>
      </form>
    </div>
  )
}
