import { useEffect } from 'react'
import { useRouter } from 'next/router'

export default function Dashboard() {
  const router = useRouter()

  useEffect(() => {
    // Get user from localStorage and redirect to role-specific dashboard
    const userData = localStorage.getItem('sims_user')
    if (userData) {
      const user = JSON.parse(userData)
      router.push(`/${user.role}/dashboard`)
    } else {
      router.push('/login')
    }
  }, [])

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh' 
    }}>
      <div>Redirecting to your dashboard...</div>
    </div>
  )
}
