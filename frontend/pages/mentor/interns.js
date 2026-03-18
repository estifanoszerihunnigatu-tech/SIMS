import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { mentorAPI } from '../../services/api';

export default function CurrentInterns() {
  const router = useRouter();
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInterns();
  }, []);

  const fetchInterns = async () => {
    try {
      console.log('Fetching current interns...');
      const data = await mentorAPI.getApplications();
      console.log('Applications data:', data);
      
      // Filter only accepted applications (these are current interns)
      const acceptedApps = (Array.isArray(data) ? data : (data.data || []))
        .filter(app => app.status === 'accepted');
      
      setInterns(acceptedApps);
      setLoading(false);
    } catch (err) {
      console.error('Error loading interns:', err);
      setError('Failed to load current interns');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Current Interns</h1>
        
        {error && <div className="alert alert-error">{error}</div>}

        {interns.length === 0 ? (
          <div className="empty-state">
            <p>No current interns</p>
            <p className="hint">Accepted applications will appear here</p>
          </div>
        ) : (
          <div className="interns-grid">
            {interns.map(intern => (
              <div key={intern.id} className="intern-card">
                <div className="card-header">
                  <div className="avatar">{intern.student?.name?.charAt(0) || 'S'}</div>
                  <div className="info">
                    <h3>{intern.student?.name || 'Unknown'}</h3>
                    <p className="email">{intern.student?.email}</p>
                  </div>
                </div>
                
                <div className="card-body">
                  <div className="detail-row">
                    <span className="label">Internship:</span>
                    <span className="value">{intern.internship?.title}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Student ID:</span>
                    <span className="value">{intern.student?.student_id || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Major:</span>
                    <span className="value">{intern.student?.major || 'N/A'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Year:</span>
                    <span className="value">Year {intern.student?.year || 'N/A'}</span>
                  </div>
                  {intern.student?.gpa && (
                    <div className="detail-row">
                      <span className="label">GPA:</span>
                      <span className="value">{intern.student.gpa}</span>
                    </div>
                  )}
                  <div className="detail-row">
                    <span className="label">Started:</span>
                    <span className="value">{new Date(intern.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <button 
                    onClick={() => router.push(`/mentor/applications/${intern.id}/reports`)} 
                    className="btn-reports"
                  >
                    📄 View Reports
                  </button>
                  <button 
                    onClick={() => router.push(`/mentor/evaluations/new?application_id=${intern.id}`)} 
                    className="btn-evaluate"
                  >
                    Submit Evaluation
                  </button>
                  <button 
                    onClick={() => router.push(`/mentor/applications/${intern.id}`)} 
                    className="btn-view"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .interns-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
        .intern-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; display: flex; align-items: center; gap: 15px; }
        .avatar { width: 50px; height: 50px; border-radius: 50%; background: white; color: #667eea; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: bold; }
        .info h3 { margin: 0 0 5px 0; font-size: 18px; }
        .email { margin: 0; font-size: 14px; opacity: 0.9; }
        .card-body { padding: 20px; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
        .detail-row:last-child { border-bottom: none; }
        .label { font-weight: 600; color: #666; }
        .value { color: #333; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; display: flex; gap: 10px; }
        .btn-reports, .btn-evaluate, .btn-view { flex: 1; padding: 10px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; transition: all 0.2s; }
        .btn-reports { background: #007bff; color: white; }
        .btn-reports:hover { background: #0056b3; }
        .btn-evaluate { background: #28a745; color: white; }
        .btn-evaluate:hover { background: #218838; }
        .btn-view { background: white; color: #007bff; border: 1px solid #007bff; }
        .btn-view:hover { background: #f0f7ff; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .empty-state p { margin: 10px 0; }
        .hint { font-size: 14px; color: #999; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
