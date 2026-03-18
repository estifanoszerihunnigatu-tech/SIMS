import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { studentAPI } from '../../services/api';

export default function StudentProfile() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    student_id: '',
    major: '',
    year: '',
    gpa: '',
    skills: '',
    resume_url: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await studentAPI.getProfile();
      setProfile(data);
      setFormData({
        name: data.user?.name || '',
        email: data.user?.email || '',
        phone: data.phone || '',
        student_id: data.student_id || '',
        major: data.major || '',
        year: data.year || '',
        gpa: data.gpa || '',
        skills: data.skills || '',
        resume_url: data.resume_url || ''
      });
      setLoading(false);
    } catch (err) {
      setError('Failed to load profile');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await studentAPI.updateProfile(formData);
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

            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>Student ID</label>
              <input
                type="text"
                value={formData.student_id}
                onChange={(e) => setFormData({...formData, student_id: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Major</label>
              <input
                type="text"
                value={formData.major}
                onChange={(e) => setFormData({...formData, major: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label>Year</label>
              <select
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: e.target.value})}
                required
              >
                <option value="">Select Year</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>

            <div className="form-group">
              <label>GPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="4"
                value={formData.gpa}
                onChange={(e) => setFormData({...formData, gpa: e.target.value})}
              />
            </div>

            <div className="form-group">
              <label>Skills (comma separated)</label>
              <textarea
                value={formData.skills}
                onChange={(e) => setFormData({...formData, skills: e.target.value})}
                rows="3"
              />
            </div>

            <div className="form-group">
              <label>Resume URL</label>
              <input
                type="url"
                value={formData.resume_url}
                onChange={(e) => setFormData({...formData, resume_url: e.target.value})}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary">Save Changes</button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-card">
            <div className="profile-section">
              <h2>Personal Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Name:</label>
                  <span>{profile?.user?.name}</span>
                </div>
                <div className="info-item">
                  <label>Email:</label>
                  <span>{profile?.user?.email}</span>
                </div>
                <div className="info-item">
                  <label>Phone:</label>
                  <span>{profile?.phone || 'Not provided'}</span>
                </div>
                <div className="info-item">
                  <label>Student ID:</label>
                  <span>{profile?.student_id}</span>
                </div>
              </div>
            </div>

            <div className="profile-section">
              <h2>Academic Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Major:</label>
                  <span>{profile?.major}</span>
                </div>
                <div className="info-item">
                  <label>Year:</label>
                  <span>Year {profile?.year}</span>
                </div>
                <div className="info-item">
                  <label>GPA:</label>
                  <span>{profile?.gpa || 'Not provided'}</span>
                </div>
              </div>
            </div>

            <div className="profile-section">
              <h2>Skills</h2>
              <p>{profile?.skills || 'No skills listed'}</p>
            </div>

            {profile?.resume_url && (
              <div className="profile-section">
                <h2>Resume</h2>
                <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="btn-link">
                  View Resume
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .form-card, .profile-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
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
        .btn-link { color: #007bff; text-decoration: none; }
        .btn-link:hover { text-decoration: underline; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        .alert-success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
