import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { supervisorAPI } from '../../../services/api';

export default function SubmitEvaluation() {
  const router = useRouter();
  const { student_id } = router.query;
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    student_id: '',
    application_id: '',
    score: '',
    comments: '',
    technical_skills: '',
    communication: '',
    teamwork: '',
    professionalism: '',
    problem_solving: '',
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (student_id) {
      setFormData(prev => ({ ...prev, student_id }));
    }
  }, [student_id]);

  const fetchStudents = async () => {
    try {
      const data = await supervisorAPI.getSupervisedStudents();
      setStudents(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      console.error('Error loading students:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.student_id || !formData.score || !formData.comments) {
      setError('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const criteria = {
        technical_skills: parseInt(formData.technical_skills) || 0,
        communication: parseInt(formData.communication) || 0,
        teamwork: parseInt(formData.teamwork) || 0,
        professionalism: parseInt(formData.professionalism) || 0,
        problem_solving: parseInt(formData.problem_solving) || 0,
      };

      await supervisorAPI.submitEvaluation({
        application_id: formData.application_id || null,
        student_id: formData.student_id,
        score: parseInt(formData.score),
        comments: formData.comments,
        criteria: criteria,
      });

      alert('Evaluation submitted successfully!');
      router.push('/supervisor/evaluations');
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
        
        <h1>Submit Student Evaluation</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="evaluation-form">
          <div className="form-group">
            <label>Select Student *</label>
            <select
              value={formData.student_id}
              onChange={(e) => setFormData({...formData, student_id: e.target.value})}
              required
            >
              <option value="">-- Select Student --</option>
              {students.map(student => (
                <option key={student.id} value={student.user_id}>
                  {student.user?.name} - {student.student_id}
                </option>
              ))}
            </select>
          </div>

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
            <h3>Evaluation Criteria (Optional)</h3>
            <div className="criteria-grid">
              <div className="form-group">
                <label>Technical Skills (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.technical_skills}
                  onChange={(e) => setFormData({...formData, technical_skills: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Communication (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.communication}
                  onChange={(e) => setFormData({...formData, communication: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Teamwork (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.teamwork}
                  onChange={(e) => setFormData({...formData, teamwork: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Professionalism (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.professionalism}
                  onChange={(e) => setFormData({...formData, professionalism: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Problem Solving (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.problem_solving}
                  onChange={(e) => setFormData({...formData, problem_solving: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Comments *</label>
            <textarea
              value={formData.comments}
              onChange={(e) => setFormData({...formData, comments: e.target.value})}
              rows="6"
              placeholder="Provide detailed feedback on the student's performance..."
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

      <style jsx>{`
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; font-size: 14px; }
        h1 { margin-bottom: 30px; }
        .evaluation-form { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; font-family: inherit; }
        .form-group textarea { resize: vertical; }
        .criteria-section { margin: 30px 0; padding: 20px; background: #f8f9fa; border-radius: 8px; }
        .criteria-section h3 { margin: 0 0 20px 0; font-size: 16px; color: #333; }
        .criteria-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
        .form-actions { display: flex; gap: 10px; margin-top: 30px; }
        .btn-submit { flex: 1; padding: 12px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 16px; }
        .btn-submit:hover:not(:disabled) { background: #218838; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-cancel { flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 16px; }
        .btn-cancel:hover { background: #5a6268; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
