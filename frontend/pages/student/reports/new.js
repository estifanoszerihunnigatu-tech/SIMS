import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { studentAPI } from '../../../services/api';

export default function NewReport() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [formData, setFormData] = useState({
    application_id: '',
    content: '',
    type: 'weekly',
    file_path: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      console.log('=== FETCHING APPLICATIONS ===');
      console.log('Token:', localStorage.getItem('sims_token') ? 'EXISTS' : 'MISSING');
      console.log('User:', localStorage.getItem('sims_user'));
      
      const apps = await studentAPI.getMyApplications();
      console.log('Raw API response:', JSON.stringify(apps, null, 2));
      console.log('Response type:', typeof apps);
      console.log('Is array?', Array.isArray(apps));
      
      // Handle both array and object responses
      const appsArray = Array.isArray(apps) ? apps : (apps.data || []);
      console.log('Applications array:', appsArray);
      console.log('Array length:', appsArray.length);
      
      if (appsArray.length > 0) {
        console.log('First application structure:', JSON.stringify(appsArray[0], null, 2));
      }
      
      const accepted = appsArray.filter(app => {
        const hasInternship = !!app.internship;
        const isAccepted = app.status === 'accepted';
        console.log(`App ${app.id}: status="${app.status}" (accepted=${isAccepted}), has internship=${hasInternship}`);
        return isAccepted && hasInternship;
      });
      
      console.log('Accepted applications count:', accepted.length);
      console.log('Accepted applications:', JSON.stringify(accepted, null, 2));
      setApplications(accepted);
      
      if (accepted.length === 0) {
        setError('No accepted internships found. Please apply for internships and wait for acceptance.');
      }
    } catch (err) {
      console.error('=== ERROR LOADING APPLICATIONS ===');
      console.error('Error object:', err);
      console.error('Error response:', err.response);
      console.error('Error message:', err.message);
      setError('Failed to load applications. Please try logging out and logging in again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await studentAPI.submitReport(formData);
      router.push('/student/reports');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report');
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back to Reports
        </button>

        <div className="form-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h1 style={{ margin: 0 }}>Submit New Report</h1>
            <button 
              type="button" 
              onClick={fetchInternships} 
              className="btn-refresh"
              style={{ padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              🔄 Refresh Applications
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {applications.length === 0 && !error && (
            <div className="alert alert-info">
              <strong>No accepted internships found.</strong>
              <p>You need to have an accepted internship application before you can submit reports.</p>
              <p><strong>Troubleshooting:</strong></p>
              <ul style={{ marginLeft: '20px', marginTop: '10px' }}>
                <li>Click the "🔄 Refresh Applications" button above</li>
                <li>Try logging out and logging in again</li>
                <li>Check the test page: <a href="/test-api" style={{ color: '#0056b3', textDecoration: 'underline' }}>Test API</a></li>
                <li>Open browser console (F12) to see detailed logs</li>
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Internship *</label>
              <select
                value={formData.application_id}
                onChange={(e) => setFormData({...formData, application_id: e.target.value})}
                required
              >
                <option value="">Select Internship</option>
                {applications.map(app => (
                  <option key={app.id} value={app.id}>
                    {app.internship.title} - {app.internship.company_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Report Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                required
              >
                <option value="weekly">Weekly Report</option>
                <option value="final">Final Report</option>
              </select>
            </div>

            <div className="form-group">
              <label>Content *</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                rows="12"
                placeholder="Describe your progress, achievements, challenges, and learnings..."
                required
              />
            </div>

            <div className="form-group">
              <label>Attachments URL</label>
              <input
                type="url"
                value={formData.file_path}
                onChange={(e) => setFormData({...formData, file_path: e.target.value})}
                placeholder="https://example.com/report-attachments.pdf"
              />
              <small>Optional: Link to supporting documents</small>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn-submit">
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
              <button type="button" onClick={() => router.back()} className="btn-cancel">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; }
        .form-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 30px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
        .form-group small { display: block; margin-top: 5px; color: #666; font-size: 12px; }
        .form-actions { display: flex; gap: 10px; margin-top: 30px; }
        .btn-submit { flex: 1; padding: 12px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-submit:hover:not(:disabled) { background: #0056b3; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-cancel { flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-cancel:hover { background: #545b62; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .alert-info { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
        .alert-info p { margin: 8px 0; }
      `}</style>
    </Layout>
  );
}
