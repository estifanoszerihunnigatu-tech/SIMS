import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';

export default function StudentInternships() {
  const router = useRouter();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    location: '',
    type: '',
    status: 'open'
  });

  useEffect(() => {
    fetchInternships();
  }, [filters]);

  const fetchInternships = async () => {
    try {
      const data = await studentAPI.getInternships(filters);
      setInternships(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load internships');
      setLoading(false);
    }
  };

  const filteredInternships = (internships || []).filter(internship =>
    internship.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    internship.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    internship.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>Available Internships</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="search-filter-bar">
          <input
            type="text"
            placeholder="Search internships..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <div className="filters">
            <select
              value={filters.type}
              onChange={(e) => setFilters({...filters, type: e.target.value})}
              className="filter-select"
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="remote">Remote</option>
            </select>

            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="filter-select"
            >
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="">All Status</option>
            </select>
          </div>
        </div>

        {filteredInternships.length === 0 ? (
          <div className="empty-state">
            <p>No internships found matching your criteria.</p>
          </div>
        ) : (
          <div className="internships-grid">
            {filteredInternships.map(internship => (
              <div key={internship.id} className="internship-card">
                <div className="card-header">
                  <h3>{internship.title}</h3>
                  <span className={`status-badge ${internship.status}`}>
                    {internship.status}
                  </span>
                </div>

                <div className="card-body">
                  <p className="company">{internship.company_name}</p>
                  <p className="location">📍 {internship.location}</p>
                  <p className="description">{internship.description?.substring(0, 150)}...</p>

                  <div className="card-meta">
                    <span className="type">{internship.type}</span>
                    <span className="duration">{internship.duration} months</span>
                  </div>

                  {internship.requirements && (
                    <div className="requirements">
                      <strong>Requirements:</strong>
                      <p>{internship.requirements.substring(0, 100)}...</p>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  <button
                    onClick={() => router.push(`/student/internships/${internship.id}`)}
                    className="btn-view"
                  >
                    View Details
                  </button>
                  {(internship.status === 'open' || internship.status === 'active') && (
                    <button
                      onClick={() => router.push(`/student/internships/${internship.id}/apply`)}
                      className="btn-apply"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .search-filter-bar { display: flex; gap: 15px; margin-bottom: 30px; flex-wrap: wrap; }
        .search-input { flex: 1; min-width: 300px; padding: 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
        .filters { display: flex; gap: 10px; }
        .filter-select { padding: 12px; border: 1px solid #ddd; border-radius: 4px; background: white; cursor: pointer; }
        .internships-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
        .internship-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; transition: transform 0.2s; }
        .internship-card:hover { transform: translateY(-2px); box-shadow: 0 4px 8px rgba(0,0,0,0.15); }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: start; }
        .card-header h3 { margin: 0; font-size: 18px; color: #333; }
        .status-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; }
        .status-badge.open { background: #d4edda; color: #155724; }
        .status-badge.active { background: #d4edda; color: #155724; }
        .status-badge.closed { background: #f8d7da; color: #721c24; }
        .card-body { padding: 20px; }
        .company { font-weight: 600; color: #007bff; margin-bottom: 8px; }
        .location { color: #666; font-size: 14px; margin-bottom: 12px; }
        .description { color: #555; font-size: 14px; line-height: 1.5; margin-bottom: 15px; }
        .card-meta { display: flex; gap: 10px; margin-bottom: 15px; }
        .card-meta span { padding: 4px 10px; background: #f0f0f0; border-radius: 4px; font-size: 12px; }
        .requirements { font-size: 13px; color: #666; margin-top: 10px; }
        .requirements strong { display: block; margin-bottom: 5px; color: #333; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; display: flex; gap: 10px; }
        .btn-view { flex: 1; padding: 10px; border: 1px solid #007bff; background: white; color: #007bff; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-view:hover { background: #f0f7ff; }
        .btn-apply { flex: 1; padding: 10px; border: none; background: #007bff; color: white; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-apply:hover { background: #0056b3; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
