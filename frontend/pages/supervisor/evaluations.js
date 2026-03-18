import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { supervisorAPI } from '../../services/api';

export default function SupervisorEvaluations() {
  const router = useRouter();
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const data = await supervisorAPI.getMyEvaluations();
      setEvaluations(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      console.error('Error loading evaluations:', err);
      setError('Failed to load evaluations');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>My Evaluations</h1>
          <button onClick={() => router.push('/supervisor/evaluations/new')} className="btn-submit-eval">
            + Submit Evaluation
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {evaluations.length === 0 ? (
          <div className="empty-state">
            <p>No evaluations submitted yet.</p>
            <p className="hint">Evaluations you submit for students will appear here</p>
          </div>
        ) : (
          <div className="evaluations-list">
            {evaluations.map(evaluation => (
              <div key={evaluation.id} className="evaluation-card">
                <div className="card-header">
                  <div>
                    <h3>{evaluation.application?.internship?.title}</h3>
                    <p className="student-name">Student: {evaluation.application?.student?.name}</p>
                  </div>
                  <div className="score-badge">
                    {evaluation.score}/100
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <span className="label">Submitted:</span>
                    <span>{new Date(evaluation.submitted_at || evaluation.created_at).toLocaleDateString()}</span>
                  </div>

                  <div className="comments-section">
                    <strong>Comments:</strong>
                    <p>{evaluation.comments}</p>
                  </div>

                  {evaluation.criteria && (
                    <div className="criteria-section">
                      <strong>Evaluation Criteria:</strong>
                      <div className="criteria-grid">
                        {Object.entries(JSON.parse(evaluation.criteria || '{}')).map(([key, value]) => (
                          <div key={key} className="criteria-item">
                            <span className="criteria-name">{key.replace(/_/g, ' ').toUpperCase()}:</span>
                            <span className="criteria-score">{value}/100</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1000px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .header h1 { margin: 0; }
        .btn-submit-eval { padding: 12px 24px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 14px; }
        .btn-submit-eval:hover { background: #218838; }
        h1 { margin-bottom: 30px; }
        .evaluations-list { display: flex; flex-direction: column; gap: 20px; }
        .evaluation-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 8px 0; font-size: 18px; color: #333; }
        .student-name { margin: 0; color: #666; font-size: 14px; }
        .score-badge { padding: 12px 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; font-size: 24px; font-weight: bold; }
        .card-body { padding: 20px; }
        .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; margin-bottom: 15px; }
        .label { font-weight: 600; color: #666; }
        .comments-section { margin-bottom: 20px; }
        .comments-section strong { display: block; margin-bottom: 8px; color: #333; }
        .comments-section p { margin: 0; color: #555; line-height: 1.6; background: #f8f9fa; padding: 12px; border-radius: 4px; }
        .criteria-section strong { display: block; margin-bottom: 12px; color: #333; }
        .criteria-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
        .criteria-item { display: flex; justify-content: space-between; padding: 8px 12px; background: #f0f7ff; border-radius: 4px; }
        .criteria-name { font-size: 13px; color: #666; text-transform: capitalize; }
        .criteria-score { font-weight: 600; color: #007bff; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .hint { font-size: 14px; color: #999; margin-top: 10px; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
