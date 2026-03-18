import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { mentorAPI } from '../../services/api';

export default function MentorInternships() {
  const router = useRouter();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      console.log('Fetching mentor internships...');
      const data = await mentorAPI.getMyInternships();
      console.log('Internships data received:', data);
      setInternships(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      console.error('Error loading internships:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      
      if (err.response?.status === 401) {
        setError('Session expired. Please logout and login again.');
      } else {
        setError('Failed to load internships. Please try again.');
      }
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>My Internships</h1>
          <button onClick={() => router.push('/mentor/internships/new')} className="btn-primary">
            + Post New Internship
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {internships.length === 0 ? (
          <div className="empty-state">
            <p>No internships posted yet.</p>
            <button onClick={() => router.push('/mentor/internships/new')} className="btn-primary">
              Post Your First Internship
            </button>
          </div>
        ) : (
          <div className="internships-grid">
            {internships.map(internship => (
              <div key={internship.id} className="internship-card">
                <div className="card-header">
                  <h3>{internship.title}</h3>
                  <span className={`status-badge ${internship.status}`}>{internship.status}</span>
                </div>
                <div className="card-body">
                  <p className="location">📍 {internship.location}</p>
                  <p className="description">{internship.description?.substring(0, 100)}...</p>
                  <div className="meta">
                    <span>{internship.type}</span>
                    <span>{internship.duration} months</span>
                    <span>{internship.applications_count || 0} applications</span>
                  </div>
                </div>
                <div className="card-footer">
                  <button onClick={() => router.push(`/mentor/internships/${internship.id}`)} className="btn-view">
                    View
                  </button>
                  <button onClick={() => router.push(`/mentor/internships/${internship.id}/edit`)} className="btn-edit">
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .internships-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
        .internship-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0; font-size: 18px; }
        .status-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; }
        .status-badge.open { background: #d4edda; color: #155724; }
        .status-badge.closed { background: #f8d7da; color: #721c24; }
        .card-body { padding: 20px; }
        .location { color: #666; margin-bottom: 10px; }
        .description { color: #555; font-size: 14px; line-height: 1.5; margin-bottom: 15px; }
        .meta { display: flex; gap: 10px; flex-wrap: wrap; }
        .meta span { padding: 4px 10px; background: #f0f0f0; border-radius: 4px; font-size: 12px; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; display: flex; gap: 10px; }
        .btn-view, .btn-edit { flex: 1; padding: 10px; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-view { border: 1px solid #007bff; background: white; color: #007bff; }
        .btn-view:hover { background: #f0f7ff; }
        .btn-edit { border: none; background: #28a745; color: white; }
        .btn-edit:hover { background: #218838; }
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
