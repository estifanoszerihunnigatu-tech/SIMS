import { useState, useEffect } from 'react'
import { login } from '../services/api'
import { useRouter } from 'next/router'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const router = useRouter()

  useEffect(() => {
    // Get role from URL query parameter
    if (router.query.role) {
      setSelectedRole(router.query.role)
    }
  }, [router.query.role])

  const getRoleDisplay = () => {
    const roles = {
      admin: { name: 'Admin', icon: '👤', color: '#dc3545' },
      supervisor: { name: 'Supervisor', icon: '👨‍🏫', color: '#28a745' },
      mentor: { name: 'Mentor', icon: '💼', color: '#17a2b8' },
      student: { name: 'Student', icon: '🎓', color: '#007bff' }
    }
    return roles[selectedRole] || { name: '', icon: '', color: '#007bff' }
  }

  function validateForm() {
    const newErrors = {}
    
    // Email validation
    if (!email || email.trim() === '') {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    
    // Password validation
    if (!password || password.trim() === '') {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handle(e){
    e.preventDefault()
    setErrorMessage('')
    setErrors({})
    
    // Validate form before submitting
    if (!validateForm()) {
      return
    }
    
    setLoading(true)
    
    try{
      const res = await login({email, password})
      
      if (res.token) {
        // Store token and user info
        localStorage.setItem('sims_token', res.token)
        localStorage.setItem('sims_user', JSON.stringify(res.user))
        router.push('/dashboard')
      } else {
        setErrorMessage('Login failed. No token received.')
      }
    } catch(err) {
      console.error('Login error:', err)
      
      if (err.response) {
        // Server responded with error
        if (err.response.status === 401) {
          setErrorMessage('Invalid email or password. Please try again.')
        } else if (err.response.status === 422) {
          // Validation errors from backend
          const backendErrors = err.response.data.errors || {}
          setErrors(backendErrors)
          setErrorMessage('Please fix the errors below.')
        } else {
          setErrorMessage('Login failed. Please try again.')
        }
      } else if (err.request) {
        // Request made but no response
        setErrorMessage('Cannot connect to server. Please make sure the backend is running.')
      } else {
        setErrorMessage('An unexpected error occurred. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f5f5f5'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '450px'
      }}>
        <h1 style={{
          marginBottom: '10px', 
          textAlign: 'center',
          fontSize: '24px',
          color: '#333'
        }}>
          Student Internship Management System
        </h1>

        {selectedRole && (
          <div style={{
            textAlign: 'center',
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            border: `2px solid ${getRoleDisplay().color}`
          }}>
            <div style={{fontSize: '40px', marginBottom: '5px'}}>
              {getRoleDisplay().icon}
            </div>
            <div style={{
              fontSize: '20px',
              fontWeight: '600',
              color: getRoleDisplay().color
            }}>
              {getRoleDisplay().name} Login
            </div>
          </div>
        )}

        <h2 style={{
          marginBottom: '30px', 
          textAlign: 'center',
          fontSize: '18px',
          color: '#666',
          fontWeight: 'normal'
        }}>
          {selectedRole ? 'Enter your credentials' : 'Login'}
        </h2>
        
        {errorMessage && (
          <div style={{
            backgroundColor: '#fee',
            color: '#c33',
            padding: '12px',
            borderRadius: '4px',
            marginBottom: '20px',
            border: '1px solid #fcc'
          }}>
            {errorMessage}
          </div>
        )}
        
        <form onSubmit={handle}>
          <div style={{marginBottom: '20px'}}>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
              Email
            </label>
            <input 
              type="email"
              placeholder="Enter your email" 
              value={email} 
              onChange={e => {
                setEmail(e.target.value)
                setErrors({...errors, email: ''})
              }}
              style={{
                width: '100%',
                padding: '10px',
                border: errors.email ? '1px solid #c33' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
              disabled={loading}
            />
            {errors.email && (
              <div style={{color: '#c33', fontSize: '12px', marginTop: '5px'}}>
                {errors.email}
              </div>
            )}
          </div>
          
          <div style={{marginBottom: '20px'}}>
            <label style={{display: 'block', marginBottom: '5px', fontWeight: '500'}}>
              Password
            </label>
            <input 
              type="password"
              placeholder="Enter your password" 
              value={password} 
              onChange={e => {
                setPassword(e.target.value)
                setErrors({...errors, password: ''})
              }}
              style={{
                width: '100%',
                padding: '10px',
                border: errors.password ? '1px solid #c33' : '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '14px',
                boxSizing: 'border-box'
              }}
              disabled={loading}
            />
            {errors.password && (
              <div style={{color: '#c33', fontSize: '12px', marginTop: '5px'}}>
                {errors.password}
              </div>
            )}
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: loading ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={e => !loading && (e.target.style.backgroundColor = '#0056b3')}
            onMouseOut={e => !loading && (e.target.style.backgroundColor = '#007bff')}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          paddingTop: '20px',
          borderTop: '1px solid #eee'
        }}>
          <p style={{margin: '0 0 8px 0', color: '#666', fontSize: '14px', lineHeight: '1.6'}}>
            Don't have an account? Contact your system administrator.
          </p>
          <p style={{margin: '0', fontSize: '13px'}}>
            <a 
              href="/register" 
              style={{
                color: '#007bff',
                textDecoration: 'none',
                cursor: 'pointer'
              }}
              onMouseOver={e => e.target.style.textDecoration = 'underline'}
              onMouseOut={e => e.target.style.textDecoration = 'none'}
            >
              Request account access here
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
