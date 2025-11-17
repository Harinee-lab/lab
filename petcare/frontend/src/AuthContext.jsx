import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('petcare_user')
    const storedToken = localStorage.getItem('petcare_token')
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser))
      setToken(storedToken)
    }
  }, [])

  const login = ({ user: userData, token: tokenValue }) => {
    setUser(userData)
    setToken(tokenValue)
    localStorage.setItem('petcare_user', JSON.stringify(userData))
    localStorage.setItem('petcare_token', tokenValue)
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('petcare_user')
    localStorage.removeItem('petcare_token')
  }

  const value = { user, token, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
