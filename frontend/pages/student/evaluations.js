import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';

export default function StudentEvaluations() {
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const fetchEvaluations = async () => {
    try {
      const data = await studentAPI.getEvaluations();
      setEvaluations(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load evaluations');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>My Evaluations</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {evaluations.length === 0 ? (
          <div className="empty-state">
            <p>No evaluations received yet.</p>
          </div>
        ) : (
          <div className="evaluations-list">
            {evaluations.map(evaluation => (
              <div key={evaluation.id} className="evaluation-card">
                <div className="card-header">
                  <div>
                    <h3>{evaluation.internship?.title}</h3>
                    <p className="evaluator">
                      Evaluated by: {evaluation.evaluator?.name} ({evaluation.evaluator_type})
                    </p>
                  </div>
                  <div className="score">
                    <span className="score-value">{evaluation.score}</span>
                    <span className="score-max">/100</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="section">
                    <strong>Comments:</strong>
                    <p>{evaluation.comments}</p>
                  </div>

                  {evaluation.strengths && (
                    <div className="section">
                      <strong>Strengths:</strong>
                      <p>{evaluation.strengths}</p>
                    </div>
                  )}

                  {evaluation.areas_for_improvement && (
                    <div className="section">
                      <strong>Areas for Improvement:</strong>
                      <p>{evaluation.areas_for_improvement}</p>
                    </div>
                  )}

                  <div className="meta">
                    <span>Evaluated on: {new Date(evaluation.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1000px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .evaluations-list { display: flex; flex-direction: column; gap: 20px; }
        .evaluation-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 8px 0; font-size: 18px; }
        .evaluator { color: #666; font-size: 14px; }
        .score { text-align: right; }
        .score-value { font-size: 32px; font-weight: bold; color: #007bff; }
        .score-max { font-size: 16px; color: #666; }
        .card-body { padding: 20px; }
        .section { margin-bottom: 20px; }
        .section strong { display: block; margin-bottom: 8px; color: #333; }
        .section p { color: #555; line-height: 1.6; margin: 0; }
        .meta { margin-top: 20px; padding-top: 15px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
