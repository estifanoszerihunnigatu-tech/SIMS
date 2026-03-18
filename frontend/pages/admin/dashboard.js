import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await adminAPI.getDashboard();
      setStats(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Admin Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card highlight">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{stats?.pending_account_requests || 0}</div>
            <div className="stat-label">Pending Account Requests</div>
            <button onClick={() => router.push('/admin/account-requests')} className="stat-link-primary">Review Requests →</button>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_users || 0}</div>
            <div className="stat-label">Total Users</div>
            <button onClick={() => router.push('/admin/users')} className="stat-link">Manage →</button>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_students || 0}</div>
            <div className="stat-label">Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_supervisors || 0}</div>
            <div className="stat-label">Supervisors</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_mentors || 0}</div>
            <div className="stat-label">Mentors</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_internships || 0}</div>
            <div className="stat-label">Internships</div>
            <button onClick={() => router.push('/admin/internships')} className="stat-link">View →</button>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.open_internships || 0}</div>
            <div className="stat-label">Open Internships</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.total_applications || 0}</div>
            <div className="stat-label">Applications</div>
            <button onClick={() => router.push('/admin/applications')} className="stat-link">View →</button>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats?.pending_applications || 0}</div>
            <div className="stat-label">Pending Applications</div>
          </div>
        </div>

        <div className="sections">
          <div className="section">
            <h2>Recent Users</h2>
            {stats?.recent_users?.length > 0 ? (
              <div className="list">
                {stats.recent_users.map(user => (
                  <div key={user.id} className="list-item">
                    <div>
                      <strong>{user.name}</strong>
                      <p>{user.email}</p>
                    </div>
                    <span className="role">{user.role}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No recent users</p>
            )}
          </div>

          <div className="section">
            <h2>Recent Internships</h2>
            {stats?.recent_internships?.length > 0 ? (
              <div className="list">
                {stats.recent_internships.map(internship => (
                  <div key={internship.id} className="list-item">
                    <div>
                      <strong>{internship.title}</strong>
                      <p>{internship.company_name}</p>
                    </div>
                    <span className={`status ${internship.status}`}>{internship.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No recent internships</p>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .stat-card { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat-value { font-size: 42px; font-weight: bold; color: #007bff; margin-bottom: 8px; }
        .stat-label { color: #666; font-size: 14px; margin-bottom: 12px; }
        .stat-link { background: none; border: none; color: #007bff; cursor: pointer; font-size: 13px; padding: 0; }
        .stat-link:hover { text-decoration: underline; }
        .sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; }
        .section { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .section h2 { font-size: 18px; margin-bottom: 20px; }
        .list { display: flex; flex-direction: column; gap: 10px; }
        .list-item { padding: 12px; background: #f8f9fa; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; }
        .list-item strong { display: block; margin-bottom: 4px; }
        .list-item p { margin: 0; color: #666; font-size: 13px; }
        .role, .status { padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 500; }
        .role { background: #007bff; color: white; }
        .status.open { background: #d4edda; color: #155724; }
        .status.closed { background: #f8d7da; color: #721c24; }
        .empty { color: #666; font-style: italic; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
