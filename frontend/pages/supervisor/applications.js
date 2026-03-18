import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { supervisorAPI } from '../../services/api';

export default function SupervisorApplications() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await supervisorAPI.getApplications();
      setApplications(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load applications');
      setLoading(false);
    }
  };

  const filteredApplications = (applications || []).filter(app => {
    if (filter === 'all') return true;
    if (filter === 'pending') {
      return app.status === 'pending' || app.status === 'under_academic_review' || app.status === 'submitted';
    }
    if (filter === 'approved') {
      return app.status === 'under_industry_review' || app.status === 'accepted';
    }
    return app.status === filter;
  });

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Student Applications</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending ({applications.filter(a => a.status === 'pending' || a.status === 'under_academic_review' || a.status === 'submitted').length})
          </button>
          <button
            className={filter === 'approved' ? 'active' : ''}
            onClick={() => setFilter('approved')}
          >
            Approved ({applications.filter(a => a.status === 'under_industry_review' || a.status === 'accepted').length})
          </button>
          <button
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({applications.filter(a => a.status === 'rejected').length})
          </button>
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({applications.length})
          </button>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="empty-state">
            <p>No applications found.</p>
          </div>
        ) : (
          <div className="applications-list">
            {filteredApplications.map(application => (
              <div key={application.id} className="application-card">
                <div className="card-header">
                  <div>
                    <h3>{application.student?.name}</h3>
                    <p className="internship">{application.internship?.title}</p>
                  </div>
                  <span className={`status-badge ${application.status}`}>
                    {application.status}
                  </span>
                </div>

                <div className="card-body">
                  <div className="student-info">
                    <p><strong>Student ID:</strong> {application.studentProfile?.student_id}</p>
                    <p><strong>Major:</strong> {application.studentProfile?.major}</p>
                    <p><strong>Year:</strong> Year {application.studentProfile?.year}</p>
                    {application.studentProfile?.gpa && (
                      <p><strong>GPA:</strong> {application.studentProfile?.gpa}</p>
                    )}
                  </div>

                  <div className="cover-letter">
                    <strong>Cover Letter:</strong>
                    <p>{application.cover_letter?.substring(0, 200)}...</p>
                  </div>

                  <div className="meta">
                    <span>Applied: {new Date(application.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="card-footer">
                  <button
                    onClick={() => router.push(`/supervisor/applications/${application.id}`)}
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
        .container { max-width: 1000px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .filter-bar { display: flex; gap: 10px; margin-bottom: 30px; flex-wrap: wrap; }
        .filter-bar button { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
        .filter-bar button.active { background: #007bff; color: white; border-color: #007bff; }
        .applications-list { display: flex; flex-direction: column; gap: 20px; }
        .application-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .internship { color: #007bff; font-weight: 600; font-size: 14px; }
        .status-badge { padding: 6px 16px; border-radius: 16px; font-size: 12px; font-weight: 500; color: white; }
        .status-badge.pending, .status-badge.submitted, .status-badge.under_academic_review { background: #ffc107; }
        .status-badge.approved, .status-badge.under_industry_review, .status-badge.accepted { background: #28a745; }
        .status-badge.rejected { background: #dc3545; }
        .card-body { padding: 20px; }
        .student-info { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee; }
        .student-info p { margin: 0; font-size: 14px; }
        .cover-letter { margin-bottom: 15px; }
        .cover-letter strong { display: block; margin-bottom: 8px; }
        .cover-letter p { color: #666; font-size: 14px; line-height: 1.5; margin: 0; }
        .meta { padding-top: 15px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; }
        .btn-view { width: 100%; padding: 10px; border: 1px solid #007bff; background: white; color: #007bff; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-view:hover { background: #f0f7ff; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
