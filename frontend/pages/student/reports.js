import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';

export default function StudentReports() {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await studentAPI.getReports();
      setReports(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load reports');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>My Reports</h1>
          <button onClick={() => router.push('/student/reports/new')} className="btn-primary">
            + Submit New Report
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {reports.length === 0 ? (
          <div className="empty-state">
            <p>No reports submitted yet.</p>
            <button onClick={() => router.push('/student/reports/new')} className="btn-primary">
              Submit Your First Report
            </button>
          </div>
        ) : (
          <div className="reports-list">
            {reports.map(report => (
              <div key={report.id} className="report-card">
                <div className="card-header">
                  <div>
                    <h3>{report.title}</h3>
                    <p className="internship">{report.internship?.title}</p>
                  </div>
                  <span className="date">
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>

                <div className="card-body">
                  <p className="content">{report.content?.substring(0, 200)}...</p>
                  
                  {report.attachments && (
                    <div className="attachments">
                      <strong>Attachments:</strong>
                      <a href={report.attachments} target="_blank" rel="noopener noreferrer">
                        View Attachment
                      </a>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <span className="type">{report.type || 'Progress Report'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1000px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .reports-list { display: flex; flex-direction: column; gap: 20px; }
        .report-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .internship { color: #007bff; font-weight: 600; font-size: 14px; }
        .date { color: #666; font-size: 14px; }
        .card-body { padding: 20px; }
        .content { color: #555; line-height: 1.6; margin-bottom: 15px; }
        .attachments { margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; }
        .attachments strong { display: block; margin-bottom: 8px; }
        .attachments a { color: #007bff; text-decoration: none; }
        .attachments a:hover { text-decoration: underline; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; }
        .type { padding: 4px 12px; background: #e9ecef; border-radius: 12px; font-size: 12px; }
        .empty-state { text-align: center; padding: 60px 20px; }
        .btn-primary { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-primary:hover { background: #0056b3; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
