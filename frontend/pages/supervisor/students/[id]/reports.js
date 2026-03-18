import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { supervisorAPI } from '../../../../services/api';

export default function StudentReports() {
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
      const data = await supervisorAPI.getStudentReports(id);
      setReports(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load reports');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  const studentName = reports[0]?.application?.student?.name || 'Student';

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back to Students
        </button>

        <h1>{studentName}'s Reports</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {reports.length === 0 ? (
          <div className="empty-state">
            <p>No reports submitted yet.</p>
          </div>
        ) : (
          <div className="reports-list">
            {reports.map(report => (
              <div key={report.id} className="report-card">
                <div className="card-header">
                  <div>
                    <h3>{report.application?.internship?.title}</h3>
                    <p className="company">{report.application?.internship?.company_name}</p>
                  </div>
                  <div className="meta">
                    <span className="type-badge">{report.type || 'Progress Report'}</span>
                    <span className="date">{new Date(report.created_at).toLocaleDateString()}</span>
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
        h1 { margin-bottom: 30px; }
        .reports-list { display: flex; flex-direction: column; gap: 20px; }
        .report-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0 0 5px 0; font-size: 18px; }
        .company { color: #007bff; font-weight: 600; font-size: 14px; }
        .meta { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
        .type-badge { padding: 4px 12px; background: #e9ecef; border-radius: 12px; font-size: 12px; font-weight: 500; }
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
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
