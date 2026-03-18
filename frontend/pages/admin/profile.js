import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { getCurrentUser } from '../../services/api';

export default function AdminProfile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getCurrentUser();
      setUser(data);
      setFormData({
        name: data.name || '',
        email: data.email || '',
      });
      setLoading(false);
    } catch (err) {
      console.error('Error loading profile:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    alert('Profile update functionality coming soon!');
    setEditing(false);
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>My Profile</h1>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-edit">
              Edit Profile
            </button>
          )}
        </div>

        <div className="profile-card">
          {editing ? (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-save">Save Changes</button>
                <button type="button" onClick={() => setEditing(false)} className="btn-cancel">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-info">
              <div className="info-section">
                <h2>Personal Information</h2>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Name</label>
                    <p>{user?.name}</p>
                  </div>
                  <div className="info-item">
                    <label>Email</label>
                    <p>{user?.email}</p>
                  </div>
                  <div className="info-item">
                    <label>Role</label>
                    <p className="role-badge">{user?.role}</p>
                  </div>
                  <div className="info-item">
                    <label>Account Created</label>
                    <p>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h2>Account Settings</h2>
                <div className="settings-list">
                  <div className="setting-item">
                    <span>Change Password</span>
                    <button className="btn-link">Update</button>
                  </div>
                  <div className="setting-item">
                    <span>Email Notifications</span>
                    <button className="btn-link">Configure</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        h1 { margin: 0; }
        .btn-edit { padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-edit:hover { background: #0056b3; }
        .profile-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
        .form-group input { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
        .form-actions { display: flex; gap: 10px; margin-top: 30px; }
        .btn-save { flex: 1; padding: 12px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-save:hover { background: #218838; }
        .btn-cancel { flex: 1; padding: 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500; }
        .btn-cancel:hover { background: #5a6268; }
        .profile-info { }
        .info-section { margin-bottom: 30px; }
        .info-section:last-child { margin-bottom: 0; }
        .info-section h2 { font-size: 18px; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #007bff; }
        .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .info-item label { display: block; font-weight: 600; color: #666; margin-bottom: 5px; font-size: 14px; }
        .info-item p { margin: 0; color: #333; font-size: 16px; }
        .role-badge { display: inline-block; padding: 4px 12px; background: #007bff; color: white; border-radius: 12px; font-size: 14px; text-transform: capitalize; }
        .settings-list { }
        .setting-item { display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #eee; }
        .setting-item:last-child { border-bottom: none; }
        .setting-item span { color: #333; font-weight: 500; }
        .btn-link { background: none; border: none; color: #007bff; cursor: pointer; font-weight: 500; text-decoration: underline; }
        .btn-link:hover { color: #0056b3; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
