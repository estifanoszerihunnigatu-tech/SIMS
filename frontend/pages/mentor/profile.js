import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { mentorAPI } from '../../services/api';

export default function MentorProfile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    position: '',
    department: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      console.log('Fetching mentor profile...');
      const data = await mentorAPI.getProfile();
      console.log('Profile data received:', data);
      setProfile(data);
      setFormData({
        name: data.user?.name || '',
        email: data.user?.email || '',
        phone: data.phone || '',
        company: data.company || '',
        position: data.position || '',
        department: data.department || ''
      });
      setLoading(false);
    } catch (err) {
      console.error('Error fetching profile:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);
      
      if (err.response?.status === 401) {
        setError('Session expired. Please logout and login again.');
      } else if (err.response?.status === 404) {
        setError('Mentor profile not found. Please contact administrator.');
      } else {
        setError('Failed to load profile. Please try again.');
      }
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await mentorAPI.updateProfile(formData);
      setSuccess('Profile updated successfully!');
      setEditing(false);
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>My Profile</h1>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-primary">
              Edit Profile
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {editing ? (
          <form onSubmit={handleSubmit} className="form-card">
            <div className="form-group">
              <label>Name</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input type="text" value={formData.company} onChange={(e) => setFormData({...formData, company: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Position</label>
              <input type="text" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Department</label>
              <input type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-primary">Save Changes</button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        ) : (
          <div className="profile-card">
            <div className="profile-section">
              <h2>Personal Information</h2>
              <div className="info-grid">
                <div className="info-item"><label>Name:</label><span>{profile?.user?.name}</span></div>
                <div className="info-item"><label>Email:</label><span>{profile?.user?.email}</span></div>
                <div className="info-item"><label>Phone:</label><span>{profile?.phone || 'Not provided'}</span></div>
              </div>
            </div>
            <div className="profile-section">
              <h2>Company Information</h2>
              <div className="info-grid">
                <div className="info-item"><label>Company:</label><span>{profile?.company || 'Not provided'}</span></div>
                <div className="info-item"><label>Position:</label><span>{profile?.position || 'Not provided'}</span></div>
                <div className="info-item"><label>Department:</label><span>{profile?.department || 'Not provided'}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .form-card, .profile-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
        .form-actions { display: flex; gap: 10px; margin-top: 20px; }
        .profile-section { margin-bottom: 30px; }
        .profile-section h2 { font-size: 18px; margin-bottom: 15px; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 5px; }
        .info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
        .info-item label { font-weight: 600; color: #666; }
        .info-item span { display: block; margin-top: 5px; color: #333; }
        .btn-primary { background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        .btn-primary:hover { background: #0056b3; }
        .btn-secondary { background: #6c757d; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; }
        .btn-secondary:hover { background: #545b62; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .alert-success { background: #d4edda; color: #155724; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
