import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { studentAPI } from '../../../../services/api';

export default function ApplyInternship() {
  const router = useRouter();
  const { id } = router.query;
  const [internship, setInternship] = useState(null);
  const [formData, setFormData] = useState({
    cover_letter: '',
    resume_url: '',
    expected_start_date: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchInternship();
    }
  }, [id]);

  const fetchInternship = async () => {
    try {
      const data = await studentAPI.getInternshipDetails(id);
      setInternship(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load internship details');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await studentAPI.applyInternship(id, formData);
      router.push('/student/applications');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!internship) return <Layout><div className="error">Internship not found</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back
        </button>

        <div className="apply-card">
          <h1>Apply for Internship</h1>
          
          <div className="internship-info">
            <h2>{internship.title}</h2>
            <p className="company">{internship.company_name}</p>
            <p className="location">📍 {internship.location}</p>
            
            {internship.requirements && (
              <div className="requirements-section">
                <h3>Requirements</h3>
                <p className="requirements-text">{internship.requirements}</p>
              </div>
            )}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Cover Letter *</label>
              <div className="help-text">
                <strong>What is a Cover Letter?</strong>
                <p>A cover letter is your chance to introduce yourself and explain:</p>
                <ul>
                  <li>Why you want this internship</li>
                  <li>What skills and experience you have</li>
                  <li>What you hope to learn</li>
                  <li>Why you're a good fit for this position</li>
                </ul>
              </div>
              <textarea
                value={formData.cover_letter}
                onChange={(e) => setFormData({...formData, cover_letter: e.target.value})}
                rows="8"
                placeholder="Example: I am a third-year Computer Science student interested in this internship because... I have experience with... I believe I would be a great fit because..."
                required
              />
            </div>

            <div className="form-group">
              <label>Resume URL (Optional)</label>
              <input
                type="url"
                value={formData.resume_url}
                onChange={(e) => setFormData({...formData, resume_url: e.target.value})}
                placeholder="https://example.com/your-resume.pdf"
              />
              <small>Provide a link to your resume (Google Drive, Dropbox, etc.) - Optional</small>
            </div>

            <div className="form-group">
              <label>Expected Start Date</label>
              <input
                type="date"
                value={formData.expected_start_date}
                onChange={(e) => setFormData({...formData, expected_start_date: e.target.value})}
              />
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn-submit">
                {submitting ? 'Submitting...' : 'Submit Application'}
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
        .apply-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 20px; }
        .internship-info { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .internship-info h2 { margin: 0 0 10px 0; font-size: 20px; }
        .company { font-weight: 600; color: #007bff; margin: 5px 0; }
        .location { color: #666; }
        .requirements-section { margin-top: 20px; padding-top: 20px; border-top: 2px solid #007bff; }
        .requirements-section h3 { margin: 0 0 10px 0; font-size: 16px; color: #333; }
        .requirements-text { color: #555; line-height: 1.6; background: #fff3cd; padding: 15px; border-radius: 4px; border-left: 4px solid #ffc107; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .help-text { background: #e3f2fd; padding: 15px; border-radius: 4px; margin-bottom: 10px; border-left: 4px solid #2196f3; }
        .help-text strong { display: block; margin-bottom: 8px; color: #1976d2; }
        .help-text p { margin: 5px 0; color: #555; font-size: 14px; }
        .help-text ul { margin: 10px 0 0 20px; color: #555; font-size: 14px; }
        .help-text li { margin: 5px 0; }
        .form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
        .form-group small { display: block; margin-top: 5px; color: #666; font-size: 12px; }
        .form-actions { display: flex; gap: 10px; margin-top: 30px; }
        .btn-submit { flex: 1; padding: 12px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-submit:hover:not(:disabled) { background: #0056b3; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-cancel { flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-cancel:hover { background: #545b62; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading, .error { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
