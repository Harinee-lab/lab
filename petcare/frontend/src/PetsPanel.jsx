import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const API_BASE_URL = 'http://localhost:5000'

function PetsPanel() {
  const { token, user } = useAuth()
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [species, setSpecies] = useState('')
  const [breed, setBreed] = useState('')
  const [age, setAge] = useState('')
  const [notes, setNotes] = useState('')

  const isCustomer = user?.role === 'customer'

  const fetchPets = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/pets`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to load pets')
      setPets(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) fetchPets()
  }, [token])

  const handleCreate = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/pets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          species,
          breed,
          age: age ? Number(age) : undefined,
          notes,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to create pet')
      setName('')
      setSpecies('')
      setBreed('')
      setAge('')
      setNotes('')
      setPets((prev) => [...prev, data])
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this pet?')) return
    setError('')
    try {
      const res = await fetch(`${API_BASE_URL}/api/pets/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to delete pet')
      setPets((prev) => prev.filter((p) => p._id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <h3>Pets</h3>
      {loading && <p>Loading pets...</p>}
      {error && <p className="error-text">{error}</p>}

      <ul className="list">
        {pets.map((p) => (
          <li key={p._id} className="list-item">
            <div>
              <strong>{p.name}</strong> – {p.species}
              {p.breed && <span> ({p.breed})</span>}
              {p.age != null && <span>, {p.age} yrs</span>}
              {p.notes && <div className="muted">{p.notes}</div>}
              {user?.role !== 'customer' && p.owner && (
                <div className="muted">Owner: {p.owner.name} ({p.owner.email})</div>
              )}
            </div>
            {(isCustomer || user?.role === 'admin') && (
              <button className="danger" onClick={() => handleDelete(p._id)}>
                Delete
              </button>
            )}
          </li>
        ))}
        {pets.length === 0 && !loading && <li>No pets yet.</li>}
      </ul>

      {isCustomer && (
        <form className="inline-form" onSubmit={handleCreate}>
          <h4>Add Pet</h4>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Species (Dog, Cat, etc.)"
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
          />
          <input
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
          <input
            type="text"
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button type="submit">Add Pet</button>
        </form>
      )}
    </section>
  )
}

export default PetsPanel
