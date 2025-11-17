import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const API_BASE_URL = 'http://localhost:5000'

function ServicesPanel() {
  const { token, user } = useAuth()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [duration, setDuration] = useState('')

  const isAdmin = user?.role === 'admin'

  const fetchServices = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/services`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to load services')
      setServices(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchServices()
  }, [token])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          durationMinutes: Number(duration),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create service')
      setName('')
      setDescription('')
      setPrice('')
      setDuration('')
      setServices((prev) => [...prev, data])
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service?')) return
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/services/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to delete service')
      setServices((prev) => prev.filter((s) => s._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <h3>Services</h3>
      {loading && <p>Loading services...</p>}
      {error && <p className="error-text">{error}</p>}

      <ul className="list">
        {services.map((s) => (
          <li key={s._id} className="list-item">
            <div>
              <strong>{s.name}</strong> – ₹{s.price} ({s.durationMinutes} mins)
              {s.description && <div className="muted">{s.description}</div>}
            </div>
            {isAdmin && (
              <button className="danger" onClick={() => handleDelete(s._id)}>
                Delete
              </button>
            )}
          </li>
        ))}
        {services.length === 0 && !loading && <li>No services yet.</li>}
      </ul>

      {isAdmin && (
        <form className="inline-form" onSubmit={handleCreate}>
          <h4>Add Service</h4>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Duration (minutes)"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
          <button type="submit">Create Service</button>
        </form>
      )}
    </section>
  )
}

export default ServicesPanel
