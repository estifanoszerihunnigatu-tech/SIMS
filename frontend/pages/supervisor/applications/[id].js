import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { supervisorAPI } from '../../../services/api';

export default function ApplicationReview() {
  const router = useRouter();
  const { id } = router.query;
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchApplication();
    }
  }, [id]);

  const fetchApplication = async () => {
    try {
      const data = await supervisorAPI.getApplicationDetails(id);
      setApplication(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load application');
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    const comments = prompt('Please provide reason for APPROVING this application:');
    if (!comments) {
      alert('You must provide a reason for approving');
      return;
    }
    
    setProcessing(true);
    try {
      await supervisorAPI.approveApplication(id, { comments });
      router.push('/supervisor/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve application');
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    const comments = prompt('Please provide reason for REJECTING this application:');
    if (!comments) {
      alert('You must provide a reason for rejecting');
      return;
    }
    
    setProcessing(true);
    try {
      await supervisorAPI.rejectApplication(id, { comments });
      router.push('/supervisor/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject application');
      setProcessing(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!application) return <Layout><div className="error">Application not found</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back to Applications
        </button>

        <div className="application-detail">
          <div className="header">
            <h1>Application Review</h1>
            <span className={`status-badge ${application.status}`}>
              {application.status}
            </span>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="section">
            <h2>Student Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Name:</label>
                <span>{application.student?.name}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{application.student?.email}</span>
              </div>
              <div className="info-item">
                <label>Student ID:</label>
                <span>{application.studentProfile?.student_id}</span>
              </div>
              <div className="info-item">
                <label>Major:</label>
                <span>{application.studentProfile?.major}</span>
              </div>
              <div className="info-item">
                <label>Year:</label>
                <span>Year {application.studentProfile?.year}</span>
              </div>
              {application.studentProfile?.gpa && (
                <div className="info-item">
                  <label>GPA:</label>
                  <span>{application.studentProfile?.gpa}</span>
                </div>
              )}
            </div>
          </div>

          <div className="section">
            <h2>Internship Details</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Title:</label>
                <span>{application.internship?.title}</span>
              </div>
              <div className="info-item">
                <label>Company:</label>
                <span>{application.internship?.company_name}</span>
              </div>
              <div className="info-item">
                <label>Location:</label>
                <span>{application.internship?.location}</span>
              </div>
              <div className="info-item">
                <label>Duration:</label>
                <span>{application.internship?.duration} months</span>
              </div>
            </div>
          </div>

          <div className="section">
            <h2>Cover Letter</h2>
            <p className="content">{application.cover_letter}</p>
          </div>

          {application.resume_url && (
            <div className="section">
              <h2>Resume</h2>
              <a href={application.resume_url} target="_blank" rel="noopener noreferrer" className="btn-link">
                View Resume →
              </a>
            </div>
          )}

          {application.expected_start_date && (
            <div className="section">
              <h2>Expected Start Date</h2>
              <p>{new Date(application.expected_start_date).toLocaleDateString()}</p>
            </div>
          )}

          <div className="criteria-section">
            <h2>📋 Review Criteria Checklist</h2>
            {(application.status === 'under_industry_review' || application.status === 'accepted' || application.status === 'rejected') ? (
              <p className="criteria-intro">This application was already reviewed. Here's the criteria that was used:</p>
            ) : (
              <p className="criteria-intro">Use this checklist to help make your decision:</p>
            )}
              
              <div className="criteria-box approve-criteria">
                <h3>✅ APPROVE if ALL of these are true:</h3>
                <ul>
                  <li>
                    <strong>GPA ≥ 2.5</strong> (preferably 3.0+)
                    {application.studentProfile?.gpa && (
                      <span className={application.studentProfile.gpa >= 2.5 ? 'check-pass' : 'check-fail'}>
                        {' '}→ Current: {application.studentProfile.gpa} {application.studentProfile.gpa >= 2.5 ? '✓' : '✗'}
                      </span>
                    )}
                  </li>
                  <li>
                    <strong>Year 2, 3, or 4</strong> (not Year 1)
                    {application.studentProfile?.year && (
                      <span className={application.studentProfile.year >= 2 ? 'check-pass' : 'check-fail'}>
                        {' '}→ Current: Year {application.studentProfile.year} {application.studentProfile.year >= 2 ? '✓' : '✗'}
                      </span>
                    )}
                  </li>
                  <li><strong>Major matches</strong> internship field</li>
                  <li><strong>Good cover letter</strong> (professional, shows interest)</li>
                  <li><strong>Can commit</strong> to full duration</li>
                  <li><strong>No academic/behavioral issues</strong></li>
                </ul>
              </div>

              <div className="criteria-box reject-criteria">
                <h3>❌ REJECT if ANY of these are true:</h3>
                <ul>
                  <li><strong>GPA &lt; 2.5</strong> (too low)</li>
                  <li><strong>Year 1 student</strong> (not ready yet)</li>
                  <li><strong>Major unrelated</strong> to internship</li>
                  <li><strong>Poor/no cover letter</strong> (unprofessional)</li>
                  <li><strong>Cannot commit</strong> to full duration</li>
                  <li><strong>Academic probation</strong> or disciplinary issues</li>
                </ul>
              </div>

              <div className="criteria-examples">
                <div className="example-box">
                  <h4>Example: APPROVE ✅</h4>
                  <p>GPA: 3.6, Year 3, CS major → Software internship</p>
                </div>
                <div className="example-box">
                  <h4>Example: REJECT ❌</h4>
                  <p>GPA: 2.2, Year 1, Business major → Software internship</p>
                </div>
              </div>

              {(application.status === 'pending' || application.status === 'under_academic_review' || application.status === 'submitted') && (
                <div className="actions">
                  <button
                    onClick={handleApprove}
                    disabled={processing}
                    className="btn-approve"
                  >
                    {processing ? 'Processing...' : 'Approve Application'}
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={processing}
                    className="btn-reject"
                  >
                    {processing ? 'Processing...' : 'Reject Application'}
                  </button>
                </div>
              )}
            </div>

        </div>
      </div>

      <style jsx>{`
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; }
        .application-detail { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #eee; }
        .status-badge { padding: 6px 16px; border-radius: 16px; font-size: 14px; font-weight: 500; color: white; }
        .status-badge.pending { background: #ffc107; }
        .status-badge.approved { background: #28a745; }
        .status-badge.rejected { background: #dc3545; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 18px; margin-bottom: 15px; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px; }
        .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
        .info-item label { font-weight: 600; color: #666; display: block; margin-bottom: 5px; }
        .info-item span { color: #333; }
        .content { line-height: 1.6; color: #555; white-space: pre-wrap; }
        .btn-link { color: #007bff; text-decoration: none; font-weight: 500; }
        .btn-link:hover { text-decoration: underline; }
        
        .criteria-section { margin: 30px 0; padding: 25px; background: #f8f9fa; border-radius: 8px; border: 2px solid #dee2e6; }
        .criteria-section h2 { font-size: 20px; margin-bottom: 10px; color: #333; border: none; }
        .criteria-intro { color: #666; margin-bottom: 20px; font-size: 14px; }
        
        .criteria-box { margin-bottom: 20px; padding: 20px; border-radius: 6px; }
        .approve-criteria { background: #d4edda; border: 2px solid #28a745; }
        .reject-criteria { background: #f8d7da; border: 2px solid #dc3545; }
        .criteria-box h3 { margin: 0 0 15px 0; font-size: 16px; }
        .criteria-box ul { margin: 0; padding-left: 20px; }
        .criteria-box li { margin-bottom: 10px; line-height: 1.6; }
        
        .check-pass { color: #28a745; font-weight: 600; }
        .check-fail { color: #dc3545; font-weight: 600; }
        
        .criteria-examples { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 20px; }
        .example-box { padding: 15px; background: white; border-radius: 6px; border: 1px solid #dee2e6; }
        .example-box h4 { margin: 0 0 10px 0; font-size: 14px; }
        .example-box p { margin: 0; font-size: 13px; color: #666; }
        
        .actions { display: flex; gap: 15px; margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; }
        .btn-approve, .btn-reject { flex: 1; padding: 15px; border: none; border-radius: 4px; font-size: 16px; font-weight: 600; cursor: pointer; }
        .btn-approve { background: #28a745; color: white; }
        .btn-approve:hover:not(:disabled) { background: #218838; }
        .btn-reject { background: #dc3545; color: white; }
        .btn-reject:hover:not(:disabled) { background: #c82333; }
        .btn-approve:disabled, .btn-reject:disabled { opacity: 0.6; cursor: not-allowed; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading, .error { text-align: center; padding: 40px; }
        
        .criteria-examples { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 20px; }
        .example-box { padding: 15px; background: white; border-radius: 6px; border: 1px solid #dee2e6; }
        .example-box h4 { margin: 0 0 10px 0; font-size: 14px; }
        .example-box p { margin: 0; font-size: 13px; color: #666; }
      `}</style>
    </Layout>
  );
}
