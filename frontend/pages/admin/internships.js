import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminInternships() {
  const router = useRouter();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const data = await adminAPI.getInternships();
      setInternships(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load internships');
      setLoading(false);
    }
  };

  const filteredInternships = (internships || []).filter(internship => {
    if (filter === 'all') return true;
    return internship.status === filter;
  });

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Internship Management</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({internships.length})
          </button>
          <button className={filter === 'open' ? 'active' : ''} onClick={() => setFilter('open')}>
            Open ({internships.filter(i => i.status === 'open').length})
          </button>
          <button className={filter === 'closed' ? 'active' : ''} onClick={() => setFilter('closed')}>
            Closed ({internships.filter(i => i.status === 'closed').length})
          </button>
        </div>

        <div className="internships-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Applications</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {filteredInternships.map(internship => (
                <tr key={internship.id}>
                  <td><strong>{internship.title}</strong></td>
                  <td>{internship.company_name}</td>
                  <td>{internship.location}</td>
                  <td>{internship.type}</td>
                  <td>{internship.duration} months</td>
                  <td><span className={`status-badge ${internship.status}`}>{internship.status}</span></td>
                  <td>{internship.applications_count || 0}</td>
                  <td>{new Date(internship.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .filter-bar { display: flex; gap: 10px; margin-bottom: 30px; }
        .filter-bar button { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
        .filter-bar button.active { background: #007bff; color: white; border-color: #007bff; }
        .internships-table { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow-x: auto; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f8f9fa; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #dee2e6; font-size: 13px; }
        td { padding: 12px; border-bottom: 1px solid #dee2e6; font-size: 13px; }
        .status-badge { padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 500; }
        .status-badge.open { background: #d4edda; color: #155724; }
        .status-badge.closed { background: #f8d7da; color: #721c24; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
