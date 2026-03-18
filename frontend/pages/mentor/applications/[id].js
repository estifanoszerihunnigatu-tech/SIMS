import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { mentorAPI } from '../../../services/api';

export default function MentorApplicationReview() {
  const router = useRouter();
  const { id } = router.query;
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) fetchApplication();
  }, [id]);

  const fetchApplication = async () => {
    try {
      const data = await mentorAPI.getApplicationDetails(id);
      setApplication(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load application');
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    const comments = prompt('Please provide reason for ACCEPTING this application:');
    if (!comments) {
      alert('You must provide a reason for accepting');
      return;
    }
    setProcessing(true);
    try {
      await mentorAPI.acceptApplication(id, { comments });
      router.push('/mentor/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept');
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
      await mentorAPI.rejectApplication(id, { comments });
      router.push('/mentor/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject');
      setProcessing(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!application) return <Layout><div className="error">Not found</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">← Back</button>

        <div className="detail">
          <div className="header">
            <h1>Application Review</h1>
            <span className={`badge ${application.status}`}>{application.status}</span>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="section">
            <h2>Student Information</h2>
            <div className="grid">
              <div><label>Name:</label><span>{application.student?.name}</span></div>
              <div><label>Email:</label><span>{application.student?.email}</span></div>
              <div><label>Student ID:</label><span>{application.studentProfile?.student_id}</span></div>
              <div><label>Major:</label><span>{application.studentProfile?.major}</span></div>
              <div><label>Year:</label><span>Year {application.studentProfile?.year}</span></div>
              {application.studentProfile?.gpa && <div><label>GPA:</label><span>{application.studentProfile?.gpa}</span></div>}
            </div>
          </div>

          <div className="section">
            <h2>Cover Letter</h2>
            <p className="content">{application.cover_letter}</p>
          </div>

          {application.resume_url && (
            <div className="section">
              <h2>Resume</h2>
              <a href={application.resume_url} target="_blank" rel="noopener noreferrer" className="link">View Resume →</a>
            </div>
          )}

          <div className="criteria-section">
            <h2>💼 Industry Review Criteria Checklist</h2>
            {(application.status === 'accepted' || application.status === 'rejected') ? (
              <p className="criteria-intro">This application was already reviewed. Here's the criteria that was used:</p>
            ) : (
              <p className="criteria-intro">Use this checklist to help make your decision:</p>
            )}
              
              <div className="criteria-box accept-criteria">
                <h3>✅ ACCEPT if ALL of these are true:</h3>
                <ul>
                  <li>
                    <strong>Skills match</strong> job requirements
                    {application.studentProfile?.major && application.internship?.requirements && (
                      <span className="check-info"> → Major: {application.studentProfile.major}</span>
                    )}
                  </li>
                  <li>
                    <strong>GPA meets standards</strong> (company minimum)
                    {application.studentProfile?.gpa && (
                      <span className={application.studentProfile.gpa >= 2.5 ? 'check-pass' : 'check-fail'}>
                        {' '}→ Current: {application.studentProfile.gpa} {application.studentProfile.gpa >= 2.5 ? '✓' : '✗'}
                      </span>
                    )}
                  </li>
                  <li>
                    <strong>Available slots</strong> at company
                  </li>
                  <li>
                    <strong>Good cover letter</strong> (shows motivation, interest)
                  </li>
                  <li>
                    <strong>Timing works</strong> for both parties
                  </li>
                  <li>
                    <strong>Student is ready</strong> for industry work
                    {application.studentProfile?.year && (
                      <span className={application.studentProfile.year >= 2 ? 'check-pass' : 'check-fail'}>
                        {' '}→ Year {application.studentProfile.year} {application.studentProfile.year >= 2 ? '✓' : '✗'}
                      </span>
                    )}
                  </li>
                  <li>
                    <strong>Supervisor approved</strong> (academic readiness confirmed)
                    {application.supervisor_approved !== undefined && (
                      <span className={application.supervisor_approved ? 'check-pass' : 'check-fail'}>
                        {' '}→ {application.supervisor_approved ? 'Yes ✓' : 'No ✗'}
                      </span>
                    )}
                  </li>
                </ul>
              </div>

              <div className="criteria-box reject-criteria">
                <h3>❌ REJECT if ANY of these are true:</h3>
                <ul>
                  <li><strong>Skills don't match</strong> job requirements</li>
                  <li><strong>GPA too low</strong> for company standards</li>
                  <li><strong>No available slots</strong> at this time</li>
                  <li><strong>Poor cover letter</strong> (no motivation shown)</li>
                  <li><strong>Timing doesn't work</strong> (schedule conflicts)</li>
                  <li><strong>Student not ready</strong> (too early in studies)</li>
                  <li><strong>Overqualified</strong> (won't benefit from internship)</li>
                  <li><strong>Company at capacity</strong> (can't take more interns)</li>
                </ul>
              </div>

              <div className="criteria-examples">
                <div className="example-box">
                  <h4>Example: ACCEPT ✅</h4>
                  <p>CS major, GPA 3.4, Year 3, good cover letter, skills match, slots available</p>
                </div>
                <div className="example-box">
                  <h4>Example: REJECT ❌</h4>
                  <p>Wrong major, no relevant skills, company at capacity, poor application</p>
                </div>
              </div>

              <div className="decision-note">
                <strong>💡 Note:</strong> Supervisor has already approved this application from an academic perspective. 
                Your decision focuses on industry fit and company needs.
              </div>

              {(application.status === 'under_industry_review' || application.status === 'pending') && (
                <div className="actions">
                  <button onClick={handleAccept} disabled={processing} className="btn-accept">
                    {processing ? 'Processing...' : 'Accept Application'}
                  </button>
                  <button onClick={handleReject} disabled={processing} className="btn-reject">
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
        .detail { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #eee; }
        .badge { padding: 6px 16px; border-radius: 16px; font-size: 14px; font-weight: 500; color: white; }
        .badge.pending { background: #ffc107; }
        .badge.accepted { background: #28a745; }
        .badge.rejected { background: #dc3545; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 18px; margin-bottom: 15px; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
        .grid div label { font-weight: 600; color: #666; display: block; margin-bottom: 5px; }
        .grid div span { color: #333; }
        .content { line-height: 1.6; color: #555; white-space: pre-wrap; }
        .link { color: #007bff; text-decoration: none; font-weight: 500; }
        .link:hover { text-decoration: underline; }
        .actions { display: flex; gap: 15px; margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; }
        .btn-accept, .btn-reject { flex: 1; padding: 15px; border: none; border-radius: 4px; font-size: 16px; font-weight: 600; cursor: pointer; }
        .btn-accept { background: #28a745; color: white; }
        .btn-accept:hover:not(:disabled) { background: #218838; }
        .btn-reject { background: #dc3545; color: white; }
        .btn-reject:hover:not(:disabled) { background: #c82333; }
        .btn-accept:disabled, .btn-reject:disabled { opacity: 0.6; cursor: not-allowed; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading, .error { text-align: center; padding: 40px; }
        
        .criteria-section { margin: 30px 0; padding: 25px; background: #f8f9fa; border-radius: 8px; border: 2px solid #dee2e6; }
        .criteria-section h2 { font-size: 20px; margin-bottom: 10px; color: #333; border: none; }
        .criteria-intro { color: #666; margin-bottom: 20px; font-size: 14px; }
        
        .criteria-box { margin-bottom: 20px; padding: 20px; border-radius: 6px; }
        .accept-criteria { background: #d4edda; border: 2px solid #28a745; }
        .reject-criteria { background: #f8d7da; border: 2px solid #dc3545; }
        .criteria-box h3 { margin: 0 0 15px 0; font-size: 16px; }
        .criteria-box ul { margin: 0; padding-left: 20px; }
        .criteria-box li { margin-bottom: 10px; line-height: 1.6; }
        
        .check-pass { color: #28a745; font-weight: 600; }
        .check-fail { color: #dc3545; font-weight: 600; }
        .check-info { color: #007bff; font-weight: 600; }
        
        .criteria-examples { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 20px; }
        .example-box { padding: 15px; background: white; border-radius: 6px; border: 1px solid #dee2e6; }
        .example-box h4 { margin: 0 0 10px 0; font-size: 14px; }
        .example-box p { margin: 0; font-size: 13px; color: #666; }
        
        .decision-note { margin-top: 20px; padding: 15px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; font-size: 14px; color: #856404; }
        .decision-note strong { display: block; margin-bottom: 5px; }
      `}</style>
    </Layout>
  );
}
