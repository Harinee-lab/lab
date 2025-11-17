import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const API_BASE_URL = 'http://localhost:5000'

function AppointmentsPanel() {
  const { token, user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [petId, setPetId] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')

  const isCustomer = user?.role === 'customer'
  const isStaffOrAdmin = user && (user.role === 'staff' || user.role === 'admin')

  const authFetch = async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Request failed')
    return data
  }

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [apps, servicesData, petsData] = await Promise.all([
        authFetch(`${API_BASE_URL}/api/appointments`),
        authFetch(`${API_BASE_URL}/api/services`),
        authFetch(`${API_BASE_URL}/api/pets`),
      ])
      setAppointments(apps)
      setServices(servicesData)
      setPets(petsData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadData()
  }, [token])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const isoDate = new Date(date).toISOString()
      const created = await authFetch(`${API_BASE_URL}/api/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pet: petId, service: serviceId, date: isoDate, notes }),
      })
      setAppointments((prev) => [...prev, created])
      setPetId('')
      setServiceId('')
      setDate('')
      setNotes('')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleStatusChange = async (id, status) => {
    setError('')
    try {
      const updated = await authFetch(`${API_BASE_URL}/api/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      setAppointments((prev) => prev.map((a) => (a._id === id ? updated : a)))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <h3>Appointments</h3>
      {loading && <p>Loading appointments...</p>}
      {error && <p className="error-text">{error}</p>}

      <ul className="list">
        {appointments.map((a) => (
          <li key={a._id} className="list-item">
            <div>
              <strong>{a.pet?.name}</strong> – {a.service?.name}
              <div className="muted">
                {new Date(a.date).toLocaleString()} – Status: {a.status}
              </div>
              {a.customer && isStaffOrAdmin && (
                <div className="muted">Customer: {a.customer.name} ({a.customer.email})</div>
              )}
              {a.notes && <div className="muted">Notes: {a.notes}</div>}
            </div>
            {isStaffOrAdmin && (
              <div className="inline-buttons">
                <button onClick={() => handleStatusChange(a._id, 'completed')}>Completed</button>
                <button onClick={() => handleStatusChange(a._id, 'cancelled')}>Cancelled</button>
              </div>
            )}
          </li>
        ))}
        {appointments.length === 0 && !loading && <li>No appointments yet.</li>}
      </ul>

      {isCustomer && (
        <form className="inline-form" onSubmit={handleCreate}>
          <h4>Book Appointment</h4>
          <select value={petId} onChange={(e) => setPetId(e.target.value)} required>
            <option value="">Select Pet</option>
            {pets.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} required>
            <option value="">Select Service</option>
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="datetime-local"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button type="submit">Book</button>
        </form>
      )}
    </section>
  )
}

export default AppointmentsPanel
