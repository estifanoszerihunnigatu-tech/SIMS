import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { mentorAPI } from '../../../../services/api';

export default function InternReports() {
  const router = useRouter();
  const { id } = router.query;
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchReports();
    }
  }, [id]);

  const fetchReports = async () => {
    try {
      const data = await mentorAPI.getInternReports(id);
      setReports(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load reports');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  const internName = reports[0]?.application?.student?.name || 'Intern';
  const internshipTitle = reports[0]?.application?.internship?.title || 'Internship';

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back to Interns
        </button>

        <h1>{internName}'s Reports</h1>
        <p className="subtitle">{internshipTitle}</p>

        {error && <div className="alert alert-error">{error}</div>}

        {reports.length === 0 ? (
          <div className="empty-state">
            <p>No reports submitted yet.</p>
            <p className="hint">Reports will appear here once the intern submits them.</p>
          </div>
        ) : (
          <div className="reports-list">
            {reports.map(report => (
              <div key={report.id} className="report-card">
                <div className="card-header">
                  <div>
                    <span className="type-badge">{report.type || 'Progress Report'}</span>
                    <span className="date">Submitted: {new Date(report.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="card-body">
                  <div className="content">
                    <strong>Report Content:</strong>
                    <p>{report.content}</p>
                  </div>
                  
                  {report.file_path && (
                    <div className="attachments">
                      <strong>Attachments:</strong>
                      <a href={report.file_path} target="_blank" rel="noopener noreferrer">
                        📎 View Attachment
                      </a>
                    </div>
                  )}

                  {report.grade && (
                    <div className="grade">
                      <strong>Grade:</strong> {report.grade}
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
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; font-size: 16px; }
        .btn-back:hover { text-decoration: underline; }
        h1 { margin-bottom: 10px; }
        .subtitle { color: #666; font-size: 16px; margin-bottom: 30px; }
        .reports-list { display: flex; flex-direction: column; gap: 20px; }
        .report-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
        .type-badge { padding: 6px 16px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 16px; font-size: 12px; font-weight: 500; margin-right: 15px; }
        .date { color: #666; font-size: 14px; }
        .card-body { padding: 20px; }
        .content { margin-bottom: 20px; }
        .content strong { display: block; margin-bottom: 10px; color: #333; }
        .content p { color: #555; line-height: 1.6; white-space: pre-wrap; }
        .attachments { margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; }
        .attachments strong { display: block; margin-bottom: 8px; }
        .attachments a { color: #007bff; text-decoration: none; }
        .attachments a:hover { text-decoration: underline; }
        .grade { margin-top: 15px; padding: 10px; background: #d4edda; border-radius: 4px; color: #155724; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .empty-state p { margin: 10px 0; }
        .hint { font-size: 14px; color: #999; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
