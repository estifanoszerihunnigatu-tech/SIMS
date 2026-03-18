import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { supervisorAPI } from '../../services/api';

export default function SupervisedStudents() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await supervisorAPI.getSupervisedStudents();
      setStudents(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load students');
      setLoading(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <h1>My Students</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {students.length === 0 ? (
          <div className="empty-state">
            <p>No students assigned yet.</p>
          </div>
        ) : (
          <div className="students-grid">
            {students.map(student => (
              <div key={student.id} className="student-card">
                <div className="card-header">
                  <h3>{student.user?.name}</h3>
                  <span className="year">Year {student.year}</span>
                </div>

                <div className="card-body">
                  <div className="info-item">
                    <label>Email:</label>
                    <span>{student.user?.email}</span>
                  </div>
                  <div className="info-item">
                    <label>Student ID:</label>
                    <span>{student.student_id}</span>
                  </div>
                  <div className="info-item">
                    <label>Major:</label>
                    <span>{student.major}</span>
                  </div>
                  {student.gpa && (
                    <div className="info-item">
                      <label>GPA:</label>
                      <span>{student.gpa}</span>
                    </div>
                  )}
                  {student.phone && (
                    <div className="info-item">
                      <label>Phone:</label>
                      <span>{student.phone}</span>
                    </div>
                  )}
                </div>

                <div className="card-footer">
                  {student.current_internship && (
                    <div className="internship-info">
                      <strong>Current Internship:</strong>
                      <p>{student.current_internship.title}</p>
                      <p className="company">{student.current_internship.company_name}</p>
                    </div>
                  )}
                  <div className="button-group">
                    <button 
                      onClick={() => router.push(`/supervisor/students/${student.user_id}/reports`)}
                      className="btn-reports"
                    >
                      📄 View Reports
                    </button>
                    <button 
                      onClick={() => router.push(`/supervisor/evaluations/new?student_id=${student.user_id}`)}
                      className="btn-evaluate"
                    >
                      Submit Evaluation
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        h1 { margin-bottom: 30px; }
        .students-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; }
        .student-card { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        .card-header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
        .card-header h3 { margin: 0; font-size: 18px; }
        .year { padding: 4px 12px; background: #007bff; color: white; border-radius: 12px; font-size: 12px; font-weight: 500; }
        .card-body { padding: 20px; }
        .info-item { margin-bottom: 12px; }
        .info-item label { font-weight: 600; color: #666; display: block; margin-bottom: 4px; font-size: 12px; }
        .info-item span { color: #333; font-size: 14px; }
        .card-footer { padding: 15px 20px; background: #f8f9fa; border-top: 1px solid #eee; }
        .internship-info { margin-bottom: 15px; }
        .card-footer strong { display: block; margin-bottom: 8px; font-size: 12px; color: #666; }
        .card-footer p { margin: 4px 0; font-size: 14px; }
        .company { color: #007bff; font-weight: 600; }
        .button-group { display: flex; gap: 10px; }
        .btn-reports { flex: 1; padding: 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-reports:hover { background: #0056b3; }
        .btn-evaluate { flex: 1; padding: 10px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-evaluate:hover { background: #218838; }
        .empty-state { text-align: center; padding: 60px 20px; color: #666; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
