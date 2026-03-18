import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const data = await adminAPI.getAnalytics();
      setAnalytics(data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  // Extract data from backend response structure
  const totals = analytics?.totals || {};
  const usersByRole = analytics?.users_by_role || [];
  const applicationsByStatus = analytics?.applications_by_status || [];
  const internshipsByStatus = analytics?.internships_by_status || [];

  // Calculate user counts by role
  const students = usersByRole.find(u => u.role === 'student')?.count || 0;
  const supervisors = usersByRole.find(u => u.role === 'supervisor')?.count || 0;
  const mentors = usersByRole.find(u => u.role === 'mentor')?.count || 0;

  // Calculate application counts by status
  const pendingApps = applicationsByStatus.filter(a => 
    ['submitted', 'under_academic_review', 'under_industry_review'].includes(a.status)
  ).reduce((sum, a) => sum + a.count, 0);
  const acceptedApps = applicationsByStatus.find(a => a.status === 'accepted')?.count || 0;
  const rejectedApps = applicationsByStatus.find(a => a.status === 'rejected')?.count || 0;

  // Calculate internship counts by status
  const activeInternships = internshipsByStatus.find(i => i.status === 'active')?.count || 0;
  const closedInternships = internshipsByStatus.find(i => i.status === 'closed')?.count || 0;

  return (
    <Layout>
      <div className="container">
        <h1>System Analytics</h1>

        <div className="analytics-grid">
          <div className="card">
            <h3>User Statistics</h3>
            <div className="stats">
              <div className="stat"><label>Total Users:</label><span>{totals.users || 0}</span></div>
              <div className="stat"><label>Students:</label><span>{students}</span></div>
              <div className="stat"><label>Supervisors:</label><span>{supervisors}</span></div>
              <div className="stat"><label>Mentors:</label><span>{mentors}</span></div>
            </div>
          </div>

          <div className="card">
            <h3>Internship Statistics</h3>
            <div className="stats">
              <div className="stat"><label>Total Internships:</label><span>{totals.internships || 0}</span></div>
              <div className="stat"><label>Active:</label><span>{activeInternships}</span></div>
              <div className="stat"><label>Closed:</label><span>{closedInternships}</span></div>
              <div className="stat"><label>Draft/Other:</label><span>{(totals.internships || 0) - activeInternships - closedInternships}</span></div>
            </div>
          </div>

          <div className="card">
            <h3>Application Statistics</h3>
            <div className="stats">
              <div className="stat"><label>Total Applications:</label><span>{totals.applications || 0}</span></div>
              <div className="stat"><label>Pending:</label><span>{pendingApps}</span></div>
              <div className="stat"><label>Accepted:</label><span>{acceptedApps}</span></div>
              <div className="stat"><label>Rejected:</label><span>{rejectedApps}</span></div>
            </div>
          </div>

          <div className="card">
            <h3>Evaluation Statistics</h3>
            <div className="stats">
              <div className="stat"><label>Total Evaluations:</label><span>{totals.evaluations || 0}</span></div>
              <div className="stat"><label>By Supervisors:</label><span>{analytics?.recent_activity?.recent_evaluations?.length || 0}</span></div>
              <div className="stat"><label>By Mentors:</label><span>-</span></div>
            </div>
          </div>
        </div>

        <div className="charts">
          <div className="chart-card">
            <h3>Applications by Status</h3>
            <div className="chart-placeholder">
              {applicationsByStatus.map(app => (
                <p key={app.status}>{app.status}: {app.count}</p>
              ))}
              {applicationsByStatus.length === 0 && <p>No applications yet</p>}
            </div>
          </div>

          <div className="chart-card">
            <h3>Internships by Status</h3>
            <div className="chart-placeholder">
              {internshipsByStatus.map(intern => (
                <p key={intern.status}>{intern.status}: {intern.count}</p>
              ))}
              {internshipsByStatus.length === 0 && <p>No internships yet</p>}
            </div>
          </div>
        </div>

        <div className="recent-activity">
          <h2>Recent Activity</h2>
          <div className="activity-grid">
            <div className="card">
              <h3>Recent Users</h3>
              {analytics?.recent_activity?.recent_users?.slice(0, 5).map(user => (
                <div key={user.id} className="activity-item">
                  <strong>{user.name}</strong> ({user.role})
                  <small>{new Date(user.created_at).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
            <div className="card">
              <h3>Recent Applications</h3>
              {analytics?.recent_activity?.recent_applications?.slice(0, 5).map(app => (
                <div key={app.id} className="activity-item">
                  <strong>{app.student?.name || 'Unknown'}</strong>
                  <small>{app.status}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        h2 { margin: 40px 0 20px 0; font-size: 24px; }
        .analytics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .card { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .card h3 { margin: 0 0 20px 0; font-size: 18px; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        .stats { display: flex; flex-direction: column; gap: 12px; }
        .stat { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
        .stat label { font-weight: 500; color: #666; }
        .stat span { font-weight: 600; color: #333; }
        .charts { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .chart-card { background: white; padding: 25px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .chart-card h3 { margin: 0 0 20px 0; font-size: 18px; color: #333; }
        .chart-placeholder { background: #f8f9fa; padding: 20px; border-radius: 8px; color: #666; }
        .chart-placeholder p { margin: 8px 0; text-transform: capitalize; }
        .recent-activity { margin-top: 30px; }
        .activity-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(400px, 1fr)); gap: 20px; }
        .activity-item { padding: 12px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
        .activity-item strong { color: #333; }
        .activity-item small { color: #666; font-size: 12px; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
