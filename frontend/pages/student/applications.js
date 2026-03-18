import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';

export default function StudentApplications() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await studentAPI.getApplications();
      setApplications(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load applications');
      setLoading(false);
    }
  };

  const filteredApplications = (applications || []).filter(app => {
    if (filter === 'all') return true;
    if (filter === 'submitted') return ['submitted', 'under_academic_review', 'under_industry_review'].includes(app.status);
    return app.status === filter;
  });

  const getStatusColor = (status) => {
    const colors = {
      'submitted': '#ffc107',
      'under_academic_review': '#ff9800',
      'under_industry_review': '#2196f3',
      'accepted': '#28a745',
      'rejected': '#dc3545'
    };
    return colors[status] || '#6c757d';
  };

  const getStatusLabel = (status) => {
    const labels = {
      'submitted': 'Submitted',
      'under_academic_review': 'Under Academic Review',
      'under_industry_review': 'Under Industry Review',
      'accepted': 'Accepted',
      'rejected': 'Rejected'
    };
    return labels[status] || status;
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>My Applications</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({applications.length})
          </button>
          <button
            className={filter === 'submitted' ? 'active' : ''}
            onClick={() => setFilter('submitted')}
          >
            Submitted ({applications.filter(a => a.status === 'submitted' || a.status === 'under_academic_review' || a.status === 'under_industry_review').length})
          </button>
          <button
            className={filter === 'accepted' ? 'active' : ''}
            onClick={() => setFilter('accepted')}
          >
            Accepted ({applications.filter(a => a.status === 'accepted').length})
          </button>
          <button
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({applications.filter(a => a.status === 'rejected').length})
          </button>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="empty-state">
            <p>No applications found.</p>
            <button onClick={() => router.push('/student/internships')} className="btn-primary">
              Browse Internships
            </button>
          </div>
        ) : (
          <div className="applications-list">
            {filteredApplications.map(application => (
              <div key={application.id} className="application-card">
                <div className="card-header">
                  <div>
                    <h3>{application.internship?.title}</h3>
                    <p className="company">{application.internship?.company}</p>
                  </div>
                  <span
                    className="status-badge"
                    style={{ background: getStatusColor(application.status) }}
                  >
                    {getStatusLabel(application.status)}
                  </span>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <span className="label">Location:</span>
                    <span>{application.internship?.location}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Applied:</span>
                    <span>{new Date(application.created_at).toLocaleDateString()}</span>
                  </div>
                  {application.expected_start_date && (
                    <div className="info-row">
                      <span className="label">Expected Start:</span>
                      <span>{new Date(application.expected_start_date).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  {/* Show rejection reason */}
                  {application.status === 'rejected' && (application.supervisor_comments || application.mentor_comments) && (
                    <div className="rejection-reason">
                      <strong>❌ Rejection Reason:</strong>
                      <p>{application.supervisor_comments || application.mentor_comments}</p>
                    </div>
                  )}
                  
                  {/* Show approval comments */}
                  {application.status === 'accepted' && (application.supervisor_comments || application.mentor_comments) && (
                    <div className="approval-comments">
                      <strong>✅ Comments:</strong>
                      {application.supervisor_comments && (
                        <p><em>Supervisor:</em> {application.supervisor_comments}</p>
                      )}
                      {application.mentor_comments && (
                        <p><em>Mentor:</em> {application.mentor_comments}</p>
                      )}
                    </div>
                  )}
                  
                  {application.cover_letter && (
                    <div className="cover-letter">
                      <strong>Cover Letter:</strong>
                      <p>{application.cover_letter.substring(0, 200)}...</p>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button
                    onClick={() => router.push(`/student/internships/${application.internship_id}`)}
                    className="btn-view"
                  >
                    View Internship
                  </button>
                  {application.resume_url && (
                    <a
                      href={application.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-resume"
                    >
                      View Resume
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1000px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .filter-bar { display: flex; gap: 10px; margin-bottom: 30px; flex-wrap: wrap; }
        .filter-bar button { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
        .filter-bar button.active { background: #007bff; color: white; border-color: #007bff; }
        .applications-list { display: flex; flex-direction: column; gap: 20px; }
        .application-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .company { color: #007bff; font-weight: 600; }
        .status-badge { padding: 6px 16px; border-radius: 16px; color: white; font-size: 12px; font-weight: 500; }
        .card-body { padding: 20px; }
        .info-row { display: flex; margin-bottom: 10px; }
        .info-row .label { font-weight: 600; margin-right: 10px; min-width: 120px; }
        
        .rejection-reason { margin: 15px 0; padding: 15px; background: #f8d7da; border-left: 4px solid #dc3545; border-radius: 4px; }
        .rejection-reason strong { display: block; margin-bottom: 8px; color: #721c24; }
        .rejection-reason p { color: #721c24; font-size: 14px; line-height: 1.5; margin: 0; }
        
        .approval-comments { margin: 15px 0; padding: 15px; background: #d4edda; border-left: 4px solid #28a745; border-radius: 4px; }
        .approval-comments strong { display: block; margin-bottom: 8px; color: #155724; }
        .approval-comments p { color: #155724; font-size: 14px; line-height: 1.5; margin: 5px 0; }
        .approval-comments em { font-weight: 600; }
        
        .cover-letter { margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; }
        .cover-letter strong { display: block; margin-bottom: 8px; }
        .cover-letter p { color: #666; font-size: 14px; line-height: 1.5; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; display: flex; gap: 10px; }
        .btn-view, .btn-resume { flex: 1; padding: 10px; text-align: center; border-radius: 4px; cursor: pointer; text-decoration: none; font-weight: 500; }
        .btn-view { border: 1px solid #007bff; background: white; color: #007bff; }
        .btn-view:hover { background: #f0f7ff; }
        .btn-resume { border: none; background: #28a745; color: white; }
        .btn-resume:hover { background: #218838; }
        .empty-state { text-align: center; padding: 60px 20px; }
        .btn-primary { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; margin-top: 20px; }
        .btn-primary:hover { background: #0056b3; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
