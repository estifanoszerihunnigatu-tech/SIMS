import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { mentorAPI } from '../../../services/api';

export default function InternshipDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) fetchInternship();
  }, [id]);

  const fetchInternship = async () => {
    try {
      const data = await mentorAPI.getInternshipDetails(id);
      setInternship(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load internship');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (!internship) return <Layout><div className="error">Not found</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">← Back</button>

        <div className="detail">
          <div className="header">
            <div>
              <h1>{internship.title}</h1>
              <p className="company">{internship.company_name}</p>
            </div>
            <span className={`badge ${internship.status}`}>{internship.status}</span>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="meta">
            <div><label>Location:</label><span>{internship.location}</span></div>
            <div><label>Type:</label><span>{internship.type}</span></div>
            <div><label>Duration:</label><span>{internship.duration} months</span></div>
            <div><label>Start:</label><span>{new Date(internship.start_date).toLocaleDateString()}</span></div>
            <div><label>End:</label><span>{new Date(internship.end_date).toLocaleDateString()}</span></div>
            {internship.stipend && <div><label>Stipend:</label><span>${internship.stipend}</span></div>}
          </div>

          <div className="section">
            <h2>Description</h2>
            <p>{internship.description}</p>
          </div>

          {internship.requirements && (
            <div className="section">
              <h2>Requirements</h2>
              <p>{internship.requirements}</p>
            </div>
          )}

          {internship.responsibilities && (
            <div className="section">
              <h2>Responsibilities</h2>
              <p>{internship.responsibilities}</p>
            </div>
          )}

          <div className="actions">
            <button onClick={() => router.push(`/mentor/internships/${id}/edit`)} className="btn-edit">
              Edit Internship
            </button>
            <button onClick={() => router.push('/mentor/applications')} className="btn-view">
              View Applications
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; }
        .detail { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #eee; }
        .header h1 { margin: 0 0 10px 0; font-size: 28px; }
        .company { font-size: 18px; color: #007bff; font-weight: 600; }
        .badge { padding: 6px 16px; border-radius: 16px; font-size: 14px; font-weight: 500; }
        .badge.open { background: #d4edda; color: #155724; }
        .badge.closed { background: #f8d7da; color: #721c24; }
        .meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
        .meta div label { font-weight: 600; color: #666; display: block; margin-bottom: 4px; font-size: 12px; }
        .meta div span { color: #333; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 20px; margin-bottom: 15px; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px; }
        .section p { line-height: 1.6; color: #555; white-space: pre-wrap; }
        .actions { display: flex; gap: 15px; margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; }
        .btn-edit, .btn-view { flex: 1; padding: 12px; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-edit { border: none; background: #28a745; color: white; }
        .btn-edit:hover { background: #218838; }
        .btn-view { border: 1px solid #007bff; background: white; color: #007bff; }
        .btn-view:hover { background: #f0f7ff; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading, .error { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
