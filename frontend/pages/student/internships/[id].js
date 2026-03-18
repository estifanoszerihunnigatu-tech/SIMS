import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { studentAPI } from '../../../services/api';

export default function InternshipDetails() {
  const router = useRouter();
  const { id } = router.query;
  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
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

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;
  if (error) return <Layout><div className="error">{error}</div></Layout>;
  if (!internship) return <Layout><div className="error">Internship not found</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">
          ← Back to Internships
        </button>

        <div className="internship-detail">
          <div className="header">
            <div>
              <h1>{internship.title}</h1>
              <p className="company">{internship.company_name}</p>
            </div>
            <span className={`status-badge ${internship.status}`}>
              {internship.status}
            </span>
          </div>

          <div className="meta-info">
            <div className="meta-item">
              <span className="label">Location:</span>
              <span className="value">📍 {internship.location}</span>
            </div>
            <div className="meta-item">
              <span className="label">Type:</span>
              <span className="value">{internship.type}</span>
            </div>
            <div className="meta-item">
              <span className="label">Duration:</span>
              <span className="value">{internship.duration} months</span>
            </div>
            <div className="meta-item">
              <span className="label">Start Date:</span>
              <span className="value">{new Date(internship.start_date).toLocaleDateString()}</span>
            </div>
            <div className="meta-item">
              <span className="label">End Date:</span>
              <span className="value">{new Date(internship.end_date).toLocaleDateString()}</span>
            </div>
            {internship.stipend && (
              <div className="meta-item">
                <span className="label">Stipend:</span>
                <span className="value">${internship.stipend}</span>
              </div>
            )}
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

          {internship.benefits && (
            <div className="section">
              <h2>Benefits</h2>
              <p>{internship.benefits}</p>
            </div>
          )}

          {internship.mentor && (
            <div className="section">
              <h2>Company Mentor</h2>
              <div className="mentor-info">
                <p><strong>Name:</strong> {internship.mentor.user?.name}</p>
                <p><strong>Email:</strong> {internship.mentor.user?.email}</p>
                {internship.mentor.position && (
                  <p><strong>Position:</strong> {internship.mentor.position}</p>
                )}
              </div>
            </div>
          )}

          {(internship.status === 'open' || internship.status === 'active') && (
            <div className="action-section">
              <button
                onClick={() => router.push(`/student/internships/${id}/apply`)}
                className="btn-apply"
              >
                Apply for this Internship
              </button>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; font-size: 14px; margin-bottom: 20px; }
        .btn-back:hover { text-decoration: underline; }
        .internship-detail { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); padding: 30px; }
        .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #eee; }
        .header h1 { margin: 0 0 10px 0; font-size: 28px; color: #333; }
        .company { font-size: 18px; color: #007bff; font-weight: 600; }
        .status-badge { padding: 6px 16px; border-radius: 16px; font-size: 14px; font-weight: 500; }
        .status-badge.open { background: #d4edda; color: #155724; }
        .status-badge.active { background: #d4edda; color: #155724; }
        .status-badge.closed { background: #f8d7da; color: #721c24; }
        .meta-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-bottom: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; }
        .meta-item { display: flex; flex-direction: column; }
        .meta-item .label { font-size: 12px; color: #666; font-weight: 600; text-transform: uppercase; margin-bottom: 4px; }
        .meta-item .value { font-size: 14px; color: #333; }
        .section { margin-bottom: 30px; }
        .section h2 { font-size: 20px; color: #333; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #007bff; }
        .section p { line-height: 1.6; color: #555; white-space: pre-wrap; }
        .mentor-info { background: #f8f9fa; padding: 15px; border-radius: 8px; }
        .mentor-info p { margin: 8px 0; }
        .action-section { margin-top: 30px; padding-top: 20px; border-top: 2px solid #eee; text-align: center; }
        .btn-apply { padding: 15px 40px; background: #007bff; color: white; border: none; border-radius: 4px; font-size: 16px; font-weight: 600; cursor: pointer; }
        .btn-apply:hover { background: #0056b3; }
        .loading, .error { text-align: center; padding: 40px; }
        .error { color: #721c24; }
      `}</style>
    </Layout>
  );
}
