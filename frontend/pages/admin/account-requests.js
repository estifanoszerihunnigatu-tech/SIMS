import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AccountRequests() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('pending');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [password, setPassword] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [filter, requests]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getAccountRequests();
      setRequests(data);
      setError('');
    } catch (err) {
      setError('Failed to load account requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    if (filter === 'all') {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(requests.filter(req => req.status === filter));
    }
  };

  const openModal = (request, action) => {
    setSelectedRequest(request);
    setModalAction(action);
    setAdminNotes('');
    setPassword('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
    setModalAction('');
    setAdminNotes('');
    setPassword('');
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;

    if (!password || password.length < 6) {
      alert('Please enter a password (minimum 6 characters)');
      return;
    }

    setProcessing(true);
    try {
      const response = await adminAPI.approveAccountRequest(selectedRequest.id, { 
        password: password,
        admin_notes: adminNotes 
      });
      
      // Show success message with password
      const message = `✓ Account Approved Successfully!\n\n` +
                     `User: ${selectedRequest.email}\n` +
                     `Password: ${password}\n\n` +
                     `✉️ An email has been sent to the user with their login credentials.\n\n` +
                     `The user can now login at: http://localhost:3000/login`;
      
      alert(message);
      
      closeModal();
      fetchRequests();
    } catch (err) {
      alert('Failed to approve request: ' + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    
    if (!adminNotes || adminNotes.trim().length < 10) {
      alert('Please provide a reason for rejection (at least 10 characters)');
      return;
    }

    setProcessing(true);
    try {
      await adminAPI.rejectAccountRequest(selectedRequest.id, { admin_notes: adminNotes });
      alert('Account request rejected.');
      closeModal();
      fetchRequests();
    } catch (err) {
      alert('Failed to reject request: ' + (err.response?.data?.message || err.message));
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#fff3cd', color: '#856404', text: 'Pending' },
      approved: { bg: '#d4edda', color: '#155724', text: 'Approved' },
      rejected: { bg: '#f8d7da', color: '#721c24', text: 'Rejected' }
    };
    const style = styles[status] || styles.pending;
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '600',
        backgroundColor: style.bg,
        color: style.color
      }}>
        {style.text}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const styles = {
      student: { bg: '#e7f3ff', color: '#004085', icon: '🎓' },
      supervisor: { bg: '#d4edda', color: '#155724', icon: '👨‍🏫' },
      mentor: { bg: '#d1ecf1', color: '#0c5460', icon: '💼' }
    };
    const style = styles[role] || styles.student;
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: '600',
        backgroundColor: style.bg,
        color: style.color
      }}>
        {style.icon} {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>Account Requests</h1>
          <button onClick={() => router.back()} className="btn-back">← Back</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-tabs">
          <button 
            className={filter === 'pending' ? 'active' : ''} 
            onClick={() => setFilter('pending')}
          >
            Pending ({requests.filter(r => r.status === 'pending').length})
          </button>
          <button 
            className={filter === 'approved' ? 'active' : ''} 
            onClick={() => setFilter('approved')}
          >
            Approved ({requests.filter(r => r.status === 'approved').length})
          </button>
          <button 
            className={filter === 'rejected' ? 'active' : ''} 
            onClick={() => setFilter('rejected')}
          >
            Rejected ({requests.filter(r => r.status === 'rejected').length})
          </button>
          <button 
            className={filter === 'all' ? 'active' : ''} 
            onClick={() => setFilter('all')}
          >
            All ({requests.length})
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading requests...</div>
        ) : filteredRequests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No {filter !== 'all' ? filter : ''} requests found</h3>
            <p>There are no account requests to display.</p>
          </div>
        ) : (
          <div className="requests-list">
            {filteredRequests.map(request => (
              <div key={request.id} className="request-card">
                <div className="request-header">
                  <div>
                    <h3>{request.name}</h3>
                    <p className="email">{request.email}</p>
                  </div>
                  <div className="badges">
                    {getRoleBadge(request.role)}
                    {getStatusBadge(request.status)}
                  </div>
                </div>

                <div className="request-body">
                  <div className="info-row">
                    <strong>Requested:</strong> {formatDate(request.created_at)}
                  </div>
                  
                  <div className="info-row">
                    <strong>Reason:</strong>
                    <p>{request.reason}</p>
                  </div>

                  {request.phone && (
                    <div className="info-row">
                      <strong>Phone:</strong> {request.phone}
                    </div>
                  )}

                  {request.student_id && (
                    <div className="info-row">
                      <strong>Student ID:</strong> {request.student_id}
                    </div>
                  )}

                  {request.department && (
                    <div className="info-row">
                      <strong>Department:</strong> {request.department}
                    </div>
                  )}

                  {request.company_name && (
                    <div className="info-row">
                      <strong>Company:</strong> {request.company_name}
                    </div>
                  )}

                  {request.status !== 'pending' && (
                    <div className="review-info">
                      <div className="info-row">
                        <strong>Reviewed:</strong> {formatDate(request.reviewed_at)}
                      </div>
                      {request.reviewer && (
                        <div className="info-row">
                          <strong>Reviewed by:</strong> {request.reviewer.name}
                        </div>
                      )}
                      {request.admin_notes && (
                        <div className="info-row">
                          <strong>Admin Notes:</strong>
                          <p>{request.admin_notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {request.status === 'pending' && (
                  <div className="request-actions">
                    <button 
                      className="btn-approve" 
                      onClick={() => openModal(request, 'approve')}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      className="btn-reject" 
                      onClick={() => openModal(request, 'reject')}
                    >
                      ✗ Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showModal && selectedRequest && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2>
                {modalAction === 'approve' ? '✓ Approve' : '✗ Reject'} Account Request
              </h2>
              
              <div className="modal-content">
                <div className="request-summary">
                  <p><strong>Name:</strong> {selectedRequest.name}</p>
                  <p><strong>Email:</strong> {selectedRequest.email}</p>
                  <p><strong>Role:</strong> {selectedRequest.role}</p>
                </div>

                {modalAction === 'approve' ? (
                  <div className="approval-info">
                    <div className="info-box success">
                      <h4>✓ You will create an account with:</h4>
                      <ul>
                        <li><strong>Email:</strong> {selectedRequest.email}</li>
                        <li><strong>Role:</strong> {selectedRequest.role}</li>
                        <li><strong>Password:</strong> You will set the password below</li>
                      </ul>
                      <p style={{marginTop: '10px', fontSize: '13px', color: '#155724'}}>
                        ✉️ <strong>The password will be automatically sent to the user's email.</strong>
                      </p>
                    </div>

                    <div className="form-group">
                      <label>Set Password for User * (Required, min 6 characters)</label>
                      <input
                        type="text"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        placeholder="Enter password for the user"
                        minLength="6"
                        required
                        style={{
                          width: '100%',
                          padding: '10px',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '14px',
                          boxSizing: 'border-box'
                        }}
                      />
                      <small style={{color: '#666', fontSize: '12px'}}>
                        This password will be emailed to the user automatically.
                      </small>
                    </div>

                    <div className="form-group">
                      <label>Admin Notes (Optional)</label>
                      <textarea
                        value={adminNotes}
                        onChange={e => setAdminNotes(e.target.value)}
                        placeholder="Add any notes about this approval..."
                        rows="3"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rejection-info">
                    <div className="info-box error">
                      <p>⚠️ This request will be rejected and the user will be notified.</p>
                    </div>

                    <div className="form-group">
                      <label>Reason for Rejection * (Required, min 10 characters)</label>
                      <textarea
                        value={adminNotes}
                        onChange={e => setAdminNotes(e.target.value)}
                        placeholder="Please explain why this request is being rejected..."
                        rows="4"
                        required
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-actions">
                <button 
                  onClick={closeModal} 
                  className="btn-cancel"
                  disabled={processing}
                >
                  Cancel
                </button>
                <button 
                  onClick={modalAction === 'approve' ? handleApprove : handleReject}
                  className={modalAction === 'approve' ? 'btn-approve' : 'btn-reject'}
                  disabled={processing}
                >
                  {processing ? 'Processing...' : (modalAction === 'approve' ? 'Approve & Create Account' : 'Reject Request')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; font-size: 14px; }
        
        .filter-tabs { display: flex; gap: 10px; margin-bottom: 30px; border-bottom: 2px solid #eee; }
        .filter-tabs button { 
          padding: 10px 20px; 
          background: none; 
          border: none; 
          border-bottom: 3px solid transparent;
          cursor: pointer; 
          font-weight: 500;
          color: #666;
          transition: all 0.2s;
        }
        .filter-tabs button:hover { color: #007bff; }
        .filter-tabs button.active { 
          color: #007bff; 
          border-bottom-color: #007bff;
        }

        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }

        .loading { text-align: center; padding: 40px; color: #666; }

        .empty-state { 
          text-align: center; 
          padding: 60px 20px; 
          background: #f8f9fa; 
          border-radius: 8px; 
        }
        .empty-icon { font-size: 60px; margin-bottom: 20px; }
        .empty-state h3 { margin-bottom: 10px; color: #333; }
        .empty-state p { color: #666; }

        .requests-list { display: flex; flex-direction: column; gap: 20px; }
        
        .request-card { 
          background: white; 
          border: 1px solid #ddd; 
          border-radius: 8px; 
          padding: 20px;
          transition: box-shadow 0.2s;
        }
        .request-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }

        .request-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: flex-start;
          margin-bottom: 15px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee;
        }
        .request-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .email { margin: 0; color: #666; font-size: 14px; }
        .badges { display: flex; gap: 10px; }

        .request-body { margin-bottom: 15px; }
        .info-row { margin-bottom: 12px; }
        .info-row strong { display: block; margin-bottom: 4px; font-size: 13px; color: #666; }
        .info-row p { margin: 0; color: #333; line-height: 1.5; }

        .review-info { 
          margin-top: 15px; 
          padding-top: 15px; 
          border-top: 1px solid #eee;
          background: #f8f9fa;
          padding: 15px;
          border-radius: 4px;
        }

        .request-actions { 
          display: flex; 
          gap: 10px; 
          padding-top: 15px;
          border-top: 1px solid #eee;
        }
        .btn-approve { 
          flex: 1;
          padding: 10px; 
          background: #28a745; 
          color: white; 
          border: none; 
          border-radius: 4px; 
          cursor: pointer; 
          font-weight: 500;
        }
        .btn-approve:hover { background: #218838; }
        .btn-reject { 
          flex: 1;
          padding: 10px; 
          background: #dc3545; 
          color: white; 
          border: none; 
          border-radius: 4px; 
          cursor: pointer; 
          font-weight: 500;
        }
        .btn-reject:hover { background: #c82333; }

        .modal-overlay { 
          position: fixed; 
          top: 0; 
          left: 0; 
          right: 0; 
          bottom: 0; 
          background: rgba(0,0,0,0.5); 
          display: flex; 
          align-items: center; 
          justify-content: center;
          z-index: 1000;
        }
        .modal { 
          background: white; 
          padding: 30px; 
          border-radius: 8px; 
          max-width: 600px; 
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }
        .modal h2 { margin: 0 0 20px 0; }
        .modal-content { margin-bottom: 20px; }
        
        .request-summary { 
          background: #f8f9fa; 
          padding: 15px; 
          border-radius: 4px; 
          margin-bottom: 20px;
        }
        .request-summary p { margin: 5px 0; }

        .info-box { 
          padding: 15px; 
          border-radius: 4px; 
          margin-bottom: 20px;
        }
        .info-box.success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .info-box.error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .info-box h4 { margin: 0 0 10px 0; }
        .info-box ul { margin: 10px 0; padding-left: 20px; }
        .info-box li { margin: 5px 0; }

        .form-group { margin-bottom: 15px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group textarea { 
          width: 100%; 
          padding: 10px; 
          border: 1px solid #ddd; 
          border-radius: 4px;
          font-family: inherit;
          resize: vertical;
        }

        .modal-actions { 
          display: flex; 
          gap: 10px; 
          justify-content: flex-end;
        }
        .btn-cancel { 
          padding: 10px 20px; 
          background: #6c757d; 
          color: white; 
          border: none; 
          border-radius: 4px; 
          cursor: pointer; 
        }
        .btn-cancel:hover { background: #545b62; }
        button:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>
    </Layout>
  );
}
