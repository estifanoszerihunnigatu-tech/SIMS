import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { mentorAPI } from '../../services/api';

export default function MentorEvaluations() {
  const router = useRouter();
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      console.log('Fetching evaluations...');
      const data = await mentorAPI.getMyEvaluations();
      console.log('Evaluations data:', data);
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
          <button onClick={() => router.push('/mentor/interns')} className="btn-primary">
            View Current Interns
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {evaluations.length === 0 ? (
          <div className="empty-state">
            <p>No evaluations submitted yet</p>
            <p className="hint">Click "View Current Interns" button above to submit evaluations</p>
          </div>
        ) : (
          <div className="evaluations-list">
            {evaluations.map(evaluation => (
              <div key={evaluation.id} className="evaluation-card">
                <div className="card-header">
                  <div>
                    <h3>{evaluation.application?.student?.name || 'Unknown Student'}</h3>
                    <p className="internship">{evaluation.application?.internship?.title}</p>
                  </div>
                  <div className="score-badge">
                    <span className="score">{evaluation.score}</span>
                    <span className="max">/100</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="info-row">
                    <span className="label">Submitted:</span>
                    <span className="value">{new Date(evaluation.submitted_at || evaluation.created_at).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="comments-section">
                    <strong>Comments:</strong>
                    <p>{evaluation.comments}</p>
                  </div>

                  {evaluation.criteria && Object.keys(evaluation.criteria).length > 0 && (
                    <div className="criteria-section">
                      <strong>Evaluation Criteria:</strong>
                      <div className="criteria-grid">
                        {Object.entries(evaluation.criteria).map(([key, value]) => (
                          <div key={key} className="criteria-item">
                            <span className="criteria-label">{key}:</span>
                            <span className="criteria-value">{value}</span>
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
        h1 { margin: 0; }
        .btn-primary { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-primary:hover { background: #0056b3; }
        .evaluations-list { display: flex; flex-direction: column; gap: 20px; }
        .evaluation-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .internship { margin: 0; font-size: 14px; opacity: 0.9; }
        .score-badge { text-align: center; background: rgba(255,255,255,0.2); padding: 10px 20px; border-radius: 8px; }
        .score { font-size: 32px; font-weight: bold; display: block; }
        .max { font-size: 14px; opacity: 0.9; }
        .card-body { padding: 20px; }
        .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; margin-bottom: 15px; }
        .label { font-weight: 600; color: #666; }
        .value { color: #333; }
        .comments-section, .criteria-section { margin-top: 15px; }
        .comments-section strong, .criteria-section strong { display: block; margin-bottom: 10px; color: #333; }
        .comments-section p { margin: 0; line-height: 1.6; color: #555; white-space: pre-wrap; }
        .criteria-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
        .criteria-item { padding: 10px; background: #f8f9fa; border-radius: 4px; }
        .criteria-label { font-weight: 600; color: #666; display: block; font-size: 14px; }
        .criteria-value { color: #333; font-size: 16px; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .empty-state p { margin: 10px 0; }
        .hint { font-size: 14px; color: #999; margin-bottom: 20px; }
        .btn-action { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; margin-top: 10px; }
        .btn-action:hover { background: #0056b3; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
