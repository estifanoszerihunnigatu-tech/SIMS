import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import { adminAPI } from '../../../services/api';

export default function EditUser() {
  const router = useRouter();
  const { id } = router.query;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'student'
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      console.log('Fetching user with ID:', id);
      const data = await adminAPI.getUserDetails(id);
      console.log('User data received:', data);
      setFormData({
        name: data.name,
        email: data.email,
        role: data.role
      });
      setLoading(false);
    } catch (err) {
      console.error('Error loading user:', err);
      console.error('Error response:', err.response?.data);
      setError('Failed to load user. Please go back and try again.');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await adminAPI.updateUser(id, formData);
      router.push('/admin/users');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">← Back</button>

        <div className="form-card">
          <h1>Edit User</h1>
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>

            <div className="form-group">
              <label>Role *</label>
              <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} required>
                <option value="student">Student</option>
                <option value="supervisor">Supervisor</option>
                <option value="mentor">Mentor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn-submit">
                {submitting ? 'Updating...' : 'Update User'}
              </button>
              <button type="button" onClick={() => router.back()} className="btn-cancel">Cancel</button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; }
        .form-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 30px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input, .form-group select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
        .form-actions { display: flex; gap: 10px; margin-top: 30px; }
        .btn-submit { flex: 1; padding: 12px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-submit:hover:not(:disabled) { background: #0056b3; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-cancel { flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-cancel:hover { background: #545b62; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
