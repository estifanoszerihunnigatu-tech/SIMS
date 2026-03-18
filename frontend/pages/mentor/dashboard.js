import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Layout from '../../components/Layout'
import { mentorAPI } from '../../services/api'

export default function MentorDashboard() {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      console.log('Fetching mentor dashboard...');
      const data = await mentorAPI.getDashboard();
      console.log('Dashboard data received:', data);
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div></Layout>
  }

  return (
    <Layout>
      <h1 style={{ marginBottom: '30px' }}>Mentor Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <StatCard title="Active Internships" value={dashboardData?.active_internships || 0} icon="💼" color="#1976d2" />
        <StatCard title="Pending Applications" value={dashboardData?.pending_applications || 0} icon="⏳" color="#ff9800" />
        <StatCard title="Current Interns" value={dashboardData?.current_interns || 0} icon="👥" color="#4caf50" />
        <StatCard title="Evaluations Submitted" value={dashboardData?.evaluations_submitted || 0} icon="⭐" color="#9c27b0" />
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '15px' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <ActionButton label="Post Internship" icon="➕" onClick={() => router.push('/mentor/internships/new')} />
          <ActionButton label="Review Applications" icon="📋" onClick={() => router.push('/mentor/applications')} />
          <ActionButton label="My Internships" icon="💼" onClick={() => router.push('/mentor/internships')} />
        </div>
      </div>

      <div>
        <h2 style={{ marginBottom: '15px' }}>Recent Applications</h2>
        {dashboardData?.recent_applications && dashboardData.recent_applications.length > 0 ? (
          <div style={{ backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
            {dashboardData.recent_applications.map((app, index) => (
              <div key={app.id} onClick={() => router.push(`/mentor/applications/${app.id}`)} style={{ padding: '15px 20px', borderBottom: index < dashboardData.recent_applications.length - 1 ? '1px solid #eee' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', transition: 'background-color 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>{app.student?.name}</h3>
                  <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>{app.internship?.title}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ padding: '4px 12px', backgroundColor: '#ff9800', color: 'white', borderRadius: '12px', fontSize: '12px', fontWeight: '500' }}>Pending</span>
                  <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#999' }}>{new Date(app.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#666' }}>No recent applications</p>
        )}
      </div>
    </Layout>
  )
}

function StatCard({ title, value, icon, color }) {
  return (
    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', borderLeft: `4px solid ${color}` }}>
      <div style={{ fontSize: '32px', marginBottom: '10px' }}>{icon}</div>
      <h3 style={{ margin: '0 0 5px 0', fontSize: '14px', color: '#666' }}>{title}</h3>
      <p style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color }}>{value}</p>
    </div>
  )
}

function ActionButton({ label, icon, onClick }) {
  return (
    <button onClick={onClick} style={{ padding: '12px 20px', backgroundColor: 'white', border: '2px solid #1976d2', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px', color: '#1976d2', fontWeight: '500' }}>
      <span style={{ fontSize: '20px' }}>{icon}</span>
      {label}
    </button>
  )
}
