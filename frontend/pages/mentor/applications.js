import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { mentorAPI } from '../../services/api';

export default function MentorApplications() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('pending');
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      console.log('Fetching mentor applications...');
      const data = await mentorAPI.getApplications();
      console.log('Applications data received:', data);
      setApplications(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      console.error('Error loading applications:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      
      if (err.response?.status === 401) {
        setError('Session expired. Please logout and login again.');
      } else {
        setError('Failed to load applications. Please try again.');
      }
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    const comments = prompt('Please provide reason for ACCEPTING this application:');
    if (!comments || comments.trim() === '') {
      alert('You must provide a reason for accepting this application');
      return;
    }
    setProcessing(id);
    try {
      await mentorAPI.acceptApplication(id, { comments });
      alert('Application accepted successfully!');
      fetchApplications(); // Reload applications
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept application');
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async (id) => {
    const comments = prompt('Please provide reason for REJECTING this application:');
    if (!comments || comments.trim() === '') {
      alert('You must provide a reason for rejecting this application');
      return;
    }
    setProcessing(id);
    try {
      await mentorAPI.rejectApplication(id, { comments });
      alert('Application rejected');
      fetchApplications(); // Reload applications
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject application');
    } finally {
      setProcessing(null);
    }
  };

  const filteredApplications = (applications || []).filter(app => {
    if (filter === 'all') return true;
    // Map 'pending' filter to 'under_industry_review' status
    if (filter === 'pending') {
      return app.status === 'under_industry_review' || app.status === 'pending';
    }
    return app.status === filter;
  });

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Applications Received</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button className={filter === 'pending' ? 'active' : ''} onClick={() => setFilter('pending')}>
            Pending ({applications.filter(a => a.status === 'under_industry_review' || a.status === 'pending').length})
          </button>
          <button className={filter === 'accepted' ? 'active' : ''} onClick={() => setFilter('accepted')}>
            Accepted ({applications.filter(a => a.status === 'accepted').length})
          </button>
          <button className={filter === 'rejected' ? 'active' : ''} onClick={() => setFilter('rejected')}>
            Rejected ({applications.filter(a => a.status === 'rejected').length})
          </button>
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({applications.length})
          </button>
        </div>

        {filteredApplications.length === 0 ? (
          <div className="empty-state"><p>No applications found.</p></div>
        ) : (
          <div className="applications-list">
            {filteredApplications.map(application => (
              <div key={application.id} className="application-card">
                <div className="card-header">
                  <div>
                    <h3>{application.student?.name}</h3>
                    <p className="internship">{application.internship?.title}</p>
                  </div>
                  <span className={`status-badge ${application.status === 'under_industry_review' ? 'pending' : application.status}`}>
                    {application.status === 'under_industry_review' ? 'Pending' : application.status}
                  </span>
                </div>
                <div className="card-body">
                  <div className="student-info">
                    <p><strong>Major:</strong> {application.student?.major}</p>
                    <p><strong>Year:</strong> Year {application.student?.year}</p>
                    {application.student?.gpa && <p><strong>GPA:</strong> {application.student?.gpa}</p>}
                  </div>
                  <div className="cover-letter">
                    <strong>Cover Letter:</strong>
                    <p>{application.cover_letter?.substring(0, 150)}...</p>
                  </div>
                </div>
                <div className="card-footer">
                  <button onClick={() => router.push(`/mentor/applications/${application.id}`)} className="btn-view">
                    View Details
                  </button>
                  {(application.status === 'under_industry_review' || application.status === 'pending') && (
                    <>
                      <button 
                        onClick={() => handleAccept(application.id)} 
                        disabled={processing === application.id}
                        className="btn-accept"
                      >
                        {processing === application.id ? 'Processing...' : 'Accept'}
                      </button>
                      <button 
                        onClick={() => handleReject(application.id)} 
                        disabled={processing === application.id}
                        className="btn-reject"
                      >
                        {processing === application.id ? 'Processing...' : 'Reject'}
                      </button>
                    </>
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
        .internship { color: #007bff; font-weight: 600; font-size: 14px; }
        .status-badge { padding: 6px 16px; border-radius: 16px; font-size: 12px; font-weight: 500; color: white; }
        .status-badge.pending { background: #ffc107; }
        .status-badge.accepted { background: #28a745; }
        .status-badge.rejected { background: #dc3545; }
        .card-body { padding: 20px; }
        .student-info { display: flex; gap: 20px; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee; }
        .student-info p { margin: 0; font-size: 14px; }
        .cover-letter strong { display: block; margin-bottom: 8px; }
        .cover-letter p { color: #666; font-size: 14px; line-height: 1.5; margin: 0; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; }
        .btn-view { width: 100%; padding: 10px; border: 1px solid #007bff; background: white; color: #007bff; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-view:hover { background: #f0f7ff; }
        .card-footer { display: flex; gap: 10px; }
        .btn-view { flex: 1; }
        .btn-accept { flex: 1; padding: 10px; border: none; background: #28a745; color: white; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-accept:hover:not(:disabled) { background: #218838; }
        .btn-reject { flex: 1; padding: 10px; border: none; background: #dc3545; color: white; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-reject:hover:not(:disabled) { background: #c82333; }
        .btn-accept:disabled, .btn-reject:disabled { opacity: 0.6; cursor: not-allowed; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
