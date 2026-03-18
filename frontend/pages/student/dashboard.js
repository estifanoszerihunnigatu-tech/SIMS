import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { studentAPI } from '../../services/api'
import { useAuth } from '../../middleware/auth'

export default function StudentDashboard() {
  useAuth('student') // Protect this page - only students can access
  
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const data = await studentAPI.getDashboard()
      setDashboardData(data)
    } catch (err) {
      console.error('Error fetching dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
      </Layout>
    )
  }

  return (
    <Layout>
      <h1 style={{ marginBottom: '30px' }}>Student Dashboard</h1>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <StatCard
          title="Total Applications"
          value={dashboardData?.total_applications || 0}
          icon="📝"
          color="#1976d2"
        />
        <StatCard
          title="Pending"
          value={dashboardData?.pending_applications || 0}
          icon="⏳"
          color="#ff9800"
        />
        <StatCard
          title="Accepted"
          value={dashboardData?.accepted_applications || 0}
          icon="✅"
          color="#4caf50"
        />
        <StatCard
          title="Rejected"
          value={dashboardData?.rejected_applications || 0}
          icon="❌"
          color="#f44336"
        />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <ActionButton
            label="Browse Internships"
            icon="🔍"
            onClick={() => router.push('/student/internships')}
          />
          <ActionButton
            label="My Applications"
            icon="📋"
            onClick={() => router.push('/student/applications')}
          />
          <ActionButton
            label="Submit Report"
            icon="📄"
            onClick={() => router.push('/student/reports/new')}
          />
        </div>
      </div>

      {/* Available Internships */}
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>
          Available Internships: {dashboardData?.available_internships || 0}
        </h2>
        <button
          onClick={() => router.push('/student/internships')}
          style={{
            padding: '10px 20px',
            backgroundColor: '#1976d2',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          View All Internships
        </button>
      </div>

      {/* Recent Applications */}
      <div>
        <h2 style={{ marginBottom: '15px' }}>Recent Applications</h2>
        {dashboardData?.recent_applications && dashboardData.recent_applications.length > 0 ? (
          <div style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
            {dashboardData.recent_applications.map((app, index) => (
              <div
                key={app.id}
                style={{
                  padding: '15px 20px',
                  borderBottom: index < dashboardData.recent_applications.length - 1 ? '1px solid #eee' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>{app.internship?.title}</h3>
                  <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                    {app.internship?.company_name}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <StatusBadge status={app.status} />
                  <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#999' }}>
                    {new Date(app.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#666' }}>No applications yet. Start by browsing internships!</p>
        )}
      </div>
    </Layout>
  )
}

function StatCard({ title, value, icon, color }) {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{ fontSize: '32px', marginBottom: '10px' }}>{icon}</div>
      <h3 style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{title}</h3>
      <p style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color }}>{value}</p>
    </div>
  )
}

function ActionButton({ label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '12px 20px',
        backgroundColor: 'white',
        border: '2px solid #1976d2',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        fontSize: '16px',
        color: '#1976d2',
        fontWeight: '500'
      }}
    >
      <span style={{ fontSize: '20px' }}>{icon}</span>
      {label}
    </button>
  )
}

function StatusBadge({ status }) {
  const statusConfig = {
    submitted: { label: 'Submitted', color: '#2196f3' },
    under_academic_review: { label: 'Under Review', color: '#ff9800' },
    under_industry_review: { label: 'Under Review', color: '#ff9800' },
    accepted: { label: 'Accepted', color: '#4caf50' },
    rejected: { label: 'Rejected', color: '#f44336' },
  }

  const config = statusConfig[status] || { label: status, color: '#999' }

  return (
    <span style={{
      padding: '4px 12px',
      backgroundColor: config.color,
      color: 'white',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '500'
    }}>
      {config.label}
    </span>
  )
}
