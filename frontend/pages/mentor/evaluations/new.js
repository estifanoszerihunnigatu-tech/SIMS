import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { mentorAPI } from '../../../services/api';

export default function SubmitEvaluation() {
  const router = useRouter();
  const { application_id } = router.query;
  const [application, setApplication] = useState(null);
  const [formData, setFormData] = useState({
    application_id: '',
    score: '',
    comments: '',
    technical_skills: '',
    communication: '',
    teamwork: '',
    problem_solving: '',
    professionalism: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (application_id) {
      setFormData(prev => ({ ...prev, application_id }));
      fetchApplication();
    }
  }, [application_id]);

  const fetchApplication = async () => {
    try {
      const data = await mentorAPI.getApplicationDetails(application_id);
      setApplication(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load application details');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const criteria = {
        'Technical Skills': formData.technical_skills,
        'Communication': formData.communication,
        'Teamwork': formData.teamwork,
        'Problem Solving': formData.problem_solving,
        'Professionalism': formData.professionalism
      };

      await mentorAPI.submitEvaluation({
        application_id: formData.application_id,
        score: parseInt(formData.score),
        comments: formData.comments,
        criteria
      });

      router.push('/mentor/evaluations');
    } catch (err) {
      console.error('Error submitting evaluation:', err);
      setError(err.response?.data?.message || 'Failed to submit evaluation');
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">← Back</button>

        <div className="form-card">
          <h1>Submit Evaluation</h1>

          {application && (
            <div className="student-info">
              <h3>{application.student?.name}</h3>
              <p>{application.internship?.title}</p>
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Overall Score (0-100) *</label>
              <input 
                type="number" 
                min="0" 
                max="100" 
                value={formData.score} 
                onChange={(e) => setFormData({...formData, score: e.target.value})} 
                required 
              />
            </div>

            <div className="criteria-section">
              <h3>Evaluation Criteria (1-10)</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Technical Skills *</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={formData.technical_skills} 
                    onChange={(e) => setFormData({...formData, technical_skills: e.target.value})} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Communication *</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={formData.communication} 
                    onChange={(e) => setFormData({...formData, communication: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Teamwork *</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={formData.teamwork} 
                    onChange={(e) => setFormData({...formData, teamwork: e.target.value})} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Problem Solving *</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={formData.problem_solving} 
                    onChange={(e) => setFormData({...formData, problem_solving: e.target.value})} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Professionalism *</label>
                <input 
                  type="number" 
                  min="1" 
                  max="10" 
                  value={formData.professionalism} 
                  onChange={(e) => setFormData({...formData, professionalism: e.target.value})} 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Comments *</label>
              <textarea 
                value={formData.comments} 
                onChange={(e) => setFormData({...formData, comments: e.target.value})} 
                rows="6" 
                placeholder="Provide detailed feedback on the intern's performance..."
                required 
              />
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn-submit">
                {submitting ? 'Submitting...' : 'Submit Evaluation'}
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
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; font-size: 16px; }
        .form-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 20px; }
        .student-info { padding: 15px; background: #f8f9fa; border-radius: 4px; margin-bottom: 30px; }
        .student-info h3 { margin: 0 0 5px 0; color: #333; }
        .student-info p { margin: 0; color: #666; }
        .criteria-section { margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 4px; }
        .criteria-section h3 { margin: 0 0 20px 0; font-size: 18px; }
        .form-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 500; color: #333; }
        .form-group input, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
        .form-group input:focus, .form-group textarea:focus { outline: none; border-color: #007bff; }
        .form-actions { display: flex; gap: 15px; margin-top: 30px; }
        .btn-submit, .btn-cancel { flex: 1; padding: 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; font-size: 16px; }
        .btn-submit { background: #28a745; color: white; }
        .btn-submit:hover:not(:disabled) { background: #218838; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-cancel { background: #6c757d; color: white; }
        .btn-cancel:hover { background: #545b62; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
