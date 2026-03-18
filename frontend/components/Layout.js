import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { logout, notificationAPI } from '../services/api'

export default function Layout({ children }) {
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('sims_user')
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      
      // Load notifications
      loadNotifications()
      
      // Check if user is trying to access wrong role's pages
      const currentPath = router.pathname
      
      if (currentPath.startsWith('/admin/') && parsedUser.role !== 'admin') {
        alert('Access Denied! You must be an Admin to access this page. Please logout and login as Admin.')
        router.push(`/${parsedUser.role}/dashboard`)
      } else if (currentPath.startsWith('/student/') && parsedUser.role !== 'student') {
        alert('Access Denied! You must be a Student to access this page. Please logout and login as Student.')
        router.push(`/${parsedUser.role}/dashboard`)
      } else if (currentPath.startsWith('/mentor/') && parsedUser.role !== 'mentor') {
        alert('Access Denied! You must be a Mentor to access this page. Please logout and login as Mentor.')
        router.push(`/${parsedUser.role}/dashboard`)
      } else if (currentPath.startsWith('/supervisor/') && parsedUser.role !== 'supervisor') {
        alert('Access Denied! You must be a Supervisor to access this page. Please logout and login as Supervisor.')
        router.push(`/${parsedUser.role}/dashboard`)
      }
    }
  }, [router.pathname])

  const loadNotifications = async () => {
    try {
      const data = await notificationAPI.getNotifications()
      const notifArray = Array.isArray(data) ? data : (data.data || [])
      setNotifications(notifArray)
      
      const unread = notifArray.filter(n => !n.read).length
      setUnreadCount(unread)
    } catch (err) {
      console.error('Error loading notifications:', err)
    }
  }

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id)
      loadNotifications()
    } catch (err) {
      console.error('Error marking notification as read:', err)
    }
  }

  const markAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead()
      loadNotifications()
    } catch (err) {
      console.error('Error marking all as read:', err)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      localStorage.removeItem('sims_token')
      localStorage.removeItem('sims_user')
      router.push('/')
    }
  }

  const getMenuItems = () => {
    if (!user) return []

    const commonItems = [
      { label: 'Dashboard', path: `/${user.role}/dashboard`, icon: '📊' },
      { label: 'Profile', path: `/${user.role}/profile`, icon: '👤' },
    ]

    switch (user.role) {
      case 'student':
        return [
          ...commonItems,
          { label: 'Browse Internships', path: '/student/internships', icon: '🔍' },
          { label: 'My Applications', path: '/student/applications', icon: '📝' },
          { label: 'My Reports', path: '/student/reports', icon: '📄' },
          { label: 'Evaluations', path: '/student/evaluations', icon: '⭐' },
        ]
      case 'supervisor':
        return [
          ...commonItems,
          { label: 'Pending Applications', path: '/supervisor/applications', icon: '📋' },
          { label: 'Supervised Students', path: '/supervisor/students', icon: '👥' },
          { label: 'Evaluations', path: '/supervisor/evaluations', icon: '⭐' },
        ]
      case 'mentor':
        return [
          ...commonItems,
          { label: 'My Internships', path: '/mentor/internships', icon: '💼' },
          { label: 'Post Internship', path: '/mentor/internships/new', icon: '➕' },
          { label: 'Applications', path: '/mentor/applications', icon: '📋' },
          { label: 'Current Interns', path: '/mentor/interns', icon: '👥' },
          { label: 'Evaluations', path: '/mentor/evaluations', icon: '⭐' },
        ]
      case 'admin':
        return [
          ...commonItems,
          { label: 'User Management', path: '/admin/users', icon: '👥' },
          { label: 'Internships', path: '/admin/internships', icon: '💼' },
          { label: 'Applications', path: '/admin/applications', icon: '📋' },
          { label: 'Analytics', path: '/admin/analytics', icon: '📈' },
          { label: 'Reports', path: '/admin/reports', icon: '📊' },
        ]
      default:
        return commonItems
    }
  }

  if (!user) {
    return <div>{children}</div>
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      {/* Sidebar */}
      {sidebarOpen && (
        <div style={{
          width: '250px',
          backgroundColor: '#1976d2',
          color: 'white',
          padding: '20px',
          boxShadow: '2px 0 5px rgba(0,0,0,0.1)'
        }}>
          <h2 
            onClick={() => router.push('/')}
            style={{ 
              marginBottom: '30px', 
              fontSize: '20px',
              cursor: 'pointer',
              transition: 'opacity 0.2s'
            }}
            onMouseOver={(e) => e.target.style.opacity = '0.8'}
            onMouseOut={(e) => e.target.style.opacity = '1'}
          >
            SIMS
          </h2>
          <nav>
            {getMenuItems().map((item, index) => (
              <div
                key={index}
                onClick={() => router.push(item.path)}
                style={{
                  padding: '12px 15px',
                  marginBottom: '5px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  backgroundColor: router.pathname === item.path ? 'rgba(255,255,255,0.2)' : 'transparent',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                onMouseOut={(e) => e.target.style.backgroundColor = router.pathname === item.path ? 'rgba(255,255,255,0.2)' : 'transparent'}
              >
                <span style={{ marginRight: '10px' }}>{item.icon}</span>
                {item.label}
              </div>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <header style={{
          backgroundColor: 'white',
          padding: '15px 30px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer'
              }}
            >
              ☰
            </button>
            <h1 style={{ fontSize: '20px', margin: 0 }}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Notification Bell */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  position: 'relative',
                  padding: '5px'
                }}
              >
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '0',
                    right: '0',
                    backgroundColor: '#dc004e',
                    color: 'white',
                    borderRadius: '50%',
                    width: '20px',
                    height: '20px',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold'
                  }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: '0',
                  marginTop: '10px',
                  width: '350px',
                  maxHeight: '400px',
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  zIndex: 1000,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '15px',
                    borderBottom: '1px solid #eee',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: '#f8f9fa'
                  }}>
                    <h3 style={{ margin: 0, fontSize: '16px' }}>Notifications</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#1976d2',
                          cursor: 'pointer',
                          fontSize: '12px',
                          textDecoration: 'underline'
                        }}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '30px', textAlign: 'center', color: '#999' }}>
                        No notifications
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => !notif.read && markAsRead(notif.id)}
                          style={{
                            padding: '15px',
                            borderBottom: '1px solid #eee',
                            cursor: notif.read ? 'default' : 'pointer',
                            backgroundColor: notif.read ? 'white' : '#e3f2fd',
                            transition: 'background-color 0.2s'
                          }}
                          onMouseOver={(e) => !notif.read && (e.currentTarget.style.backgroundColor = '#bbdefb')}
                          onMouseOut={(e) => !notif.read && (e.currentTarget.style.backgroundColor = '#e3f2fd')}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                            <strong style={{ fontSize: '14px', color: '#333' }}>{notif.title}</strong>
                            {!notif.read && (
                              <span style={{
                                width: '8px',
                                height: '8px',
                                backgroundColor: '#1976d2',
                                borderRadius: '50%',
                                marginTop: '5px'
                              }}></span>
                            )}
                          </div>
                          <p style={{ margin: '5px 0', fontSize: '13px', color: '#666' }}>
                            {notif.message}
                          </p>
                          <p style={{ margin: '5px 0 0 0', fontSize: '11px', color: '#999' }}>
                            {new Date(notif.created_at).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <span>{user.name}</span>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 16px',
                backgroundColor: '#dc004e',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ flex: 1, padding: '30px' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
