import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { login } from '../services/api'

export default function Home(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const router = useRouter()

  // Always redirect to login page (clear any old session)
  useEffect(() => {
    // Clear old session data
    localStorage.removeItem('sims_token')
    localStorage.removeItem('sims_user')
    
    // Always go to login page
    router.push('/login')
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    
    if (!selectedRole) {
      setErrorMessage('Please select your role first (Admin, Supervisor, Mentor, or Student)')
      return
    }
    
    setErrorMessage('')
    setLoading(true)
    
    try {
      const res = await login({email, password})
      
      if (res.token && res.user) {
        // Check if selected role matches actual user role
        if (res.user.role !== selectedRole) {
          setErrorMessage(`Access Denied! You selected "${selectedRole.toUpperCase()}" but your account is registered as "${res.user.role.toUpperCase()}". Please select the correct role button.`)
          setLoading(false)
          setSelectedRole('') // Reset role selection
          return
        }
        
        localStorage.setItem('sims_token', res.token)
        localStorage.setItem('sims_user', JSON.stringify(res.user))
        
        // Redirect based on actual user role from database
        router.push(`/${res.user.role}/dashboard`)
      } else {
        setErrorMessage('Login failed. No token received.')
      }
    } catch(err) {
      console.error('Login error:', err)
      if (err.response?.status === 401) {
        setErrorMessage('Invalid email or password.')
      } else {
        setErrorMessage('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const selectRole = (role) => {
    setSelectedRole(role)
    setErrorMessage('')
  }

  const getRoleColor = (role) => {
    const colors = {
      admin: '#dc3545',
      supervisor: '#28a745',
      mentor: '#17a2b8',
      student: '#007bff'
    }
    return colors[role] || '#007bff'
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{textAlign: 'center'}}>
        <h1>Redirecting to login...</h1>
      </div>
    </div>
  )
}
