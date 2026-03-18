import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import { mentorAPI } from '../../../../services/api';

export default function EditInternship() {
  const router = useRouter();
  const { id } = router.query;
  const [formData, setFormData] = useState({
    title: '', company_name: '', location: '', duration: '',
    deadline: '', description: '', requirements: '', status: 'active'
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) fetchInternship();
  }, [id]);

  const fetchInternship = async () => {
    try {
      const data = await mentorAPI.getInternshipDetails(id);
      setFormData({
        title: data.title || '',
        company_name: data.company_name || '',
        location: data.location || '',
        duration: data.duration || '',
        deadline: data.deadline || '',
        description: data.description || '',
        requirements: data.requirements || '',
        status: data.status || 'active'
      });
      setLoading(false);
    } catch (err) {
      setError('Failed to load internship');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      console.log('Updating internship:', formData);
      await mentorAPI.updateInternship(id, formData);
      router.push('/mentor/internships');
    } catch (err) {
      console.error('Update error:', err.response?.data);
      const errorMsg = err.response?.data?.message || err.response?.data?.errors 
        ? Object.values(err.response.data.errors).flat().join(', ')
        : 'Failed to update';
      setError(errorMsg);
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <button onClick={() => router.back()} className="btn-back">← Back</button>
        <div className="form-card">
          <h1>Edit Internship</h1>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="form-group"><label>Title *</label><input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required /></div>
              <div className="form-group"><label>Company Name *</label><input type="text" value={formData.company_name} onChange={(e) => setFormData({...formData, company_name: e.target.value})} required /></div>
            </div>
            <div className="row">
              <div className="form-group"><label>Location</label><input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} placeholder="e.g. New York, Remote" /></div>
              <div className="form-group"><label>Duration</label><input type="text" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} placeholder="e.g. 3 months" /></div>
            </div>
            <div className="row">
              <div className="form-group"><label>Application Deadline *</label><input type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} required /></div>
              <div className="form-group"><label>Status *</label><select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})} required><option value="draft">Draft</option><option value="active">Active</option><option value="closed">Closed</option><option value="archived">Archived</option></select></div>
            </div>
            <div className="form-group"><label>Description *</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="4" required /></div>
            <div className="form-group"><label>Requirements</label><textarea value={formData.requirements} onChange={(e) => setFormData({...formData, requirements: e.target.value})} rows="4" placeholder="List the qualifications and skills required" /></div>
            <div className="form-actions">
              <button type="submit" disabled={submitting} className="btn-submit">{submitting ? 'Updating...' : 'Update Internship'}</button>
              <button type="button" onClick={() => router.back()} className="btn-cancel">Cancel</button>
            </div>
          </form>
        </div>
      </div>
      <style jsx>{`
        .container { max-width: 900px; margin: 0 auto; padding: 20px; }
        .btn-back { background: none; border: none; color: #007bff; cursor: pointer; margin-bottom: 20px; }
        .form-card { background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 30px; }
        .row { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 5px; font-weight: 500; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; }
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
