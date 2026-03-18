import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminReports() {
  const [reportType, setReportType] = useState('overview');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, [reportType]);

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminAPI.generateReports({ type: reportType });
      setReportData(data);
      setLoading(false);
    } catch (err) {
      console.error('Error loading reports:', err);
      setError('Failed to load reports');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>System Reports</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Report Type Selector */}
        <div className="report-selector">
          <button 
            className={reportType === 'overview' ? 'active' : ''}
            onClick={() => setReportType('overview')}
          >
            Overview
          </button>
          <button 
            className={reportType === 'applications' ? 'active' : ''}
            onClick={() => setReportType('applications')}
          >
            Applications
          </button>
          <button 
            className={reportType === 'internships' ? 'active' : ''}
            onClick={() => setReportType('internships')}
          >
            Internships
          </button>
          <button 
            className={reportType === 'users' ? 'active' : ''}
            onClick={() => setReportType('users')}
          >
            Users
          </button>
        </div>

        {/* Report Content */}
        <div className="report-content">
          {reportType === 'overview' && reportData && (
            <div className="overview-report">
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Users</h3>
                  <p className="number">{reportData.total_users}</p>
                </div>
                <div className="stat-card">
                  <h3>Students</h3>
                  <p className="number">{reportData.total_students}</p>
                </div>
                <div className="stat-card">
                  <h3>Supervisors</h3>
                  <p className="number">{reportData.total_supervisors}</p>
                </div>
                <div className="stat-card">
                  <h3>Mentors</h3>
                  <p className="number">{reportData.total_mentors}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Internships</h3>
                  <p className="number">{reportData.total_internships}</p>
                </div>
                <div className="stat-card">
                  <h3>Active Internships</h3>
                  <p className="number">{reportData.active_internships}</p>
                </div>
                <div className="stat-card">
                  <h3>Total Applications</h3>
                  <p className="number">{reportData.total_applications}</p>
                </div>
                <div className="stat-card">
                  <h3>Pending Applications</h3>
                  <p className="number">{reportData.pending_applications}</p>
                </div>
                <div className="stat-card">
                  <h3>Accepted Applications</h3>
                  <p className="number">{reportData.accepted_applications}</p>
                </div>
                <div className="stat-card">
                  <h3>Rejected Applications</h3>
                  <p className="number">{reportData.rejected_applications}</p>
                </div>
              </div>
            </div>
          )}

          {reportType === 'applications' && reportData && (
            <div className="applications-report">
              <h2>Applications by Status</h2>
              <div className="chart-data">
                {reportData.by_status?.map(item => (
                  <div key={item.status} className="chart-item">
                    <span className="label">{item.status}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
              
              <h2 style={{ marginTop: '40px' }}>Applications by Month</h2>
              <div className="chart-data">
                {reportData.by_month?.map(item => (
                  <div key={item.month} className="chart-item">
                    <span className="label">{item.month}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reportType === 'internships' && reportData && (
            <div className="internships-report">
              <h2>Internships by Status</h2>
              <div className="chart-data">
                {reportData.by_status?.map(item => (
                  <div key={item.status} className="chart-item">
                    <span className="label">{item.status}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
              
              <h2 style={{ marginTop: '40px' }}>Internships by Month</h2>
              <div className="chart-data">
                {reportData.by_month?.map(item => (
                  <div key={item.month} className="chart-item">
                    <span className="label">{item.month}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {reportType === 'users' && reportData && (
            <div className="users-report">
              <h2>Users by Role</h2>
              <div className="chart-data">
                {reportData.by_role?.map(item => (
                  <div key={item.role} className="chart-item">
                    <span className="label">{item.role}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
              
              <h2 style={{ marginTop: '40px' }}>User Registrations by Month</h2>
              <div className="chart-data">
                {reportData.by_month?.map(item => (
                  <div key={item.month} className="chart-item">
                    <span className="label">{item.month}</span>
                    <span className="value">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        h2 { margin-bottom: 20px; font-size: 20px; }
        
        .report-selector { display: flex; gap: 10px; margin-bottom: 30px; }
        .report-selector button { 
          padding: 10px 20px; 
          background: white; 
          border: 2px solid #ddd; 
          border-radius: 4px; 
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }
        .report-selector button:hover { background: #f5f5f5; }
        .report-selector button.active { 
          background: #1976d2; 
          color: white; 
          border-color: #1976d2; 
        }
        
        .report-content { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        
        .stats-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
          gap: 20px; 
        }
        .stat-card { 
          background: #f8f9fa; 
          padding: 20px; 
          border-radius: 8px; 
          text-align: center;
          border-left: 4px solid #1976d2;
        }
        .stat-card h3 { 
          margin: 0 0 10px 0; 
          font-size: 14px; 
          color: #666; 
          font-weight: 500;
        }
        .stat-card .number { 
          margin: 0; 
          font-size: 32px; 
          font-weight: bold; 
          color: #1976d2; 
        }
        
        .chart-data { display: flex; flex-direction: column; gap: 10px; }
        .chart-item { 
          display: flex; 
          justify-content: space-between; 
          padding: 15px 20px; 
          background: #f8f9fa; 
          border-radius: 4px;
        }
        .chart-item .label { 
          font-weight: 500; 
          text-transform: capitalize;
        }
        .chart-item .value { 
          font-weight: bold; 
          color: #1976d2; 
          font-size: 18px;
        }
        
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
