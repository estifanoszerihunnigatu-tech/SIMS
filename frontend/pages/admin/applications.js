import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [adminComment, setAdminComment] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await adminAPI.getApplications();
      setApplications(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load applications');
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    if (!adminComment.trim() && newStatus === 'rejected') {
      alert('Please provide a reason for rejection');
      return;
    }
    
    try {
      await adminAPI.manageApplication(appId, { 
        status: newStatus,
        admin_comments: adminComment 
      });
      setShowModal(false);
      setSelectedApp(null);
      setAdminComment('');
      fetchApplications(); // Reload data
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const filteredApplications = (applications || []).filter(app => {
    if (filter === 'all') return true;
    if (filter === 'pending') return ['submitted', 'under_academic_review', 'under_industry_review'].includes(app.status);
    if (filter === 'approved') return app.status === 'accepted';
    return app.status === filter;
  });

  const pendingCount = applications.filter(a => ['submitted', 'under_academic_review', 'under_industry_review'].includes(a.status)).length;
  const approvedCount = applications.filter(a => a.status === 'accepted').length;
  const rejectedCount = applications.filter(a => a.status === 'rejected').length;

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Application Management</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({applications.length})
          </button>
          <button className={filter === 'pending' ? 'active' : ''} onClick={() => setFilter('pending')}>
            Pending ({pendingCount})
          </button>
          <button className={filter === 'approved' ? 'active' : ''} onClick={() => setFilter('approved')}>
            Approved ({approvedCount})
          </button>
          <button className={filter === 'rejected' ? 'active' : ''} onClick={() => setFilter('rejected')}>
            Rejected ({rejectedCount})
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Internship</th>
                <th>Company</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map(app => {
                // Map status to display name
                let displayStatus = app.status;
                if (app.status === 'submitted' || app.status === 'under_academic_review' || app.status === 'under_industry_review') {
                  displayStatus = 'pending';
                } else if (app.status === 'accepted') {
                  displayStatus = 'approved';
                }
                
                return (
                  <tr key={app.id}>
                    <td>{app.student?.user?.name || app.student?.name || 'Unknown'}</td>
                    <td>{app.internship?.title}</td>
                    <td>{app.internship?.company_name}</td>
                    <td><span className={`badge ${displayStatus}`}>{displayStatus}</span></td>
                    <td>{new Date(app.created_at).toLocaleDateString()}</td>
                    <td>
                      <button 
                        className="btn-action btn-view" 
                        onClick={() => { setSelectedApp(app); setShowModal(true); }}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Status Management Modal */}
        {showModal && selectedApp && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Manage Application</h2>
              <div className="modal-content">
                <p><strong>Student:</strong> {selectedApp.student?.user?.name || selectedApp.student?.name}</p>
                <p><strong>Internship:</strong> {selectedApp.internship?.title}</p>
                <p><strong>Company:</strong> {selectedApp.internship?.company_name}</p>
                <p><strong>Current Status:</strong> {selectedApp.status}</p>
                
                <div className="form-group">
                  <label><strong>Admin Comment / Reason:</strong></label>
                  <textarea
                    value={adminComment}
                    onChange={(e) => setAdminComment(e.target.value)}
                    placeholder="Provide reason for your decision (required for rejection)..."
                    rows="4"
                  />
                  <small>This will be visible to student, supervisor, and mentor</small>
                </div>
                
                <div className="status-buttons">
                  <button 
                    className="btn-status btn-accept"
                    onClick={() => handleStatusChange(selectedApp.id, 'accepted')}
                  >
                    ✓ Accept
                  </button>
                  <button 
                    className="btn-status btn-reject"
                    onClick={() => handleStatusChange(selectedApp.id, 'rejected')}
                  >
                    ✗ Reject
                  </button>
                  <button 
                    className="btn-status btn-review"
                    onClick={() => handleStatusChange(selectedApp.id, 'under_academic_review')}
                  >
                    📋 Under Review
                  </button>
                </div>
              </div>
              <button className="btn-close" onClick={() => { setShowModal(false); setAdminComment(''); }}>Close</button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .filter-bar { display: flex; gap: 10px; margin-bottom: 30px; flex-wrap: wrap; }
        .filter-bar button { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
        .filter-bar button.active { background: #007bff; color: white; border-color: #007bff; }
        .table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f8f9fa; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #dee2e6; }
        td { padding: 12px; border-bottom: 1px solid #dee2e6; }
        .badge { padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 500; color: white; }
        .badge.pending { background: #ffc107; }
        .badge.approved { background: #28a745; }
        .badge.rejected { background: #dc3545; }
        .btn-action { padding: 6px 12px; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 500; }
        .btn-view { background: #007bff; color: white; }
        .btn-view:hover { background: #0056b3; }
        
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal { background: white; padding: 30px; border-radius: 8px; max-width: 500px; width: 90%; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .modal h2 { margin: 0 0 20px 0; }
        .modal-content p { margin: 10px 0; }
        .form-group { margin: 20px 0; }
        .form-group label { display: block; margin-bottom: 8px; color: #333; }
        .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: inherit; resize: vertical; }
        .form-group small { display: block; margin-top: 5px; color: #666; font-size: 12px; }
        .status-buttons { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
        .btn-status { flex: 1; padding: 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; color: white; min-width: 120px; }
        .btn-accept { background: #28a745; }
        .btn-accept:hover { background: #218838; }
        .btn-reject { background: #dc3545; }
        .btn-reject:hover { background: #c82333; }
        .btn-review { background: #ffc107; color: #000; }
        .btn-review:hover { background: #e0a800; }
        .btn-close { margin-top: 20px; padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; width: 100%; }
        .btn-close:hover { background: #545b62; }
        
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
