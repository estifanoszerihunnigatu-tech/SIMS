import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { supervisorAPI } from '../../services/api';

export default function SupervisorDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const data = await supervisorAPI.getDashboard();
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
        <h1>Supervisor Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats?.pending_applications || 0}</div>
            <div className="stat-label">Pending Applications</div>
            <button onClick={() => router.push('/supervisor/applications')} className="stat-link">
              Review →
            </button>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.supervised_students || 0}</div>
            <div className="stat-label">Supervised Students</div>
            <button onClick={() => router.push('/supervisor/students')} className="stat-link">
              View →
            </button>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.evaluations_pending || 0}</div>
            <div className="stat-label">Evaluations Pending</div>
            <button onClick={() => router.push('/supervisor/evaluations')} className="stat-link">
              Submit →
            </button>
          </div>

          <div className="stat-card">
            <div className="stat-value">{stats?.total_evaluations || 0}</div>
            <div className="stat-label">Total Evaluations</div>
          </div>
        </div>

        <div className="sections">
          <div className="section">
            <h2>Recent Applications</h2>
            {stats?.recent_applications?.length > 0 ? (
              <div className="list">
                {stats.recent_applications.map(app => (
                  <div key={app.id} className="list-item" onClick={() => router.push(`/supervisor/applications/${app.id}`)}>
                    <div>
                      <strong>{app.student?.user?.name}</strong>
                      <p>{app.internship?.title}</p>
                    </div>
                    <span className="status pending">{app.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No recent applications</p>
            )}
          </div>

          <div className="section">
            <h2>My Students</h2>
            {stats?.recent_students?.length > 0 ? (
              <div className="list">
                {stats.recent_students.map(student => (
                  <div key={student.id} className="list-item">
                    <div>
                      <strong>{student.user?.name}</strong>
                      <p>{student.major} - Year {student.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No students assigned yet</p>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .stat-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .stat-value { font-size: 48px; font-weight: bold; color: #007bff; margin-bottom: 10px; }
        .stat-label { color: #666; font-size: 14px; margin-bottom: 15px; }
        .stat-link { background: none; border: none; color: #007bff; cursor: pointer; font-size: 14px; padding: 0; }
        .stat-link:hover { text-decoration: underline; }
        .sections { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; }
        .section { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .section h2 { font-size: 18px; margin-bottom: 20px; }
        .list { display: flex; flex-direction: column; gap: 10px; }
        .list-item { padding: 15px; background: #f8f9fa; border-radius: 4px; cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
        .list-item:hover { background: #e9ecef; }
        .list-item strong { display: block; margin-bottom: 5px; }
        .list-item p { margin: 0; color: #666; font-size: 14px; }
        .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; }
        .status.pending { background: #fff3cd; color: #856404; }
        .empty { color: #666; font-style: italic; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
