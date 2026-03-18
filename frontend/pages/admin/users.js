import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import { adminAPI } from '../../services/api';

export default function AdminUsers() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await adminAPI.getUsers();
      // Handle both array and object responses
      setUsers(Array.isArray(data) ? data : (data.data || []));
      setLoading(false);
    } catch (err) {
      setError('Failed to load users');
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await adminAPI.deleteUser(userId);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const filteredUsers = (users || []).filter(user => {
    if (filter === 'all') return true;
    return user.role === filter;
  });

  if (loading) return <Layout><div className="loading">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container">
        <div className="header">
          <h1>User Management</h1>
          <button onClick={() => router.push('/admin/users/new')} className="btn-primary">
            + Create User
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filter-bar">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({users.length})
          </button>
          <button className={filter === 'student' ? 'active' : ''} onClick={() => setFilter('student')}>
            Students ({users.filter(u => u.role === 'student').length})
          </button>
          <button className={filter === 'supervisor' ? 'active' : ''} onClick={() => setFilter('supervisor')}>
            Supervisors ({users.filter(u => u.role === 'supervisor').length})
          </button>
          <button className={filter === 'mentor' ? 'active' : ''} onClick={() => setFilter('mentor')}>
            Mentors ({users.filter(u => u.role === 'mentor').length})
          </button>
          <button className={filter === 'admin' ? 'active' : ''} onClick={() => setFilter('admin')}>
            Admins ({users.filter(u => u.role === 'admin').length})
          </button>
        </div>

        <div className="users-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td><span className={`role-badge ${user.role}`}>{user.role}</span></td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => router.push(`/admin/users/${user.id}`)} className="btn-edit">Edit</button>
                      <button onClick={() => handleDelete(user.id)} className="btn-delete">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; }
        .filter-bar { display: flex; gap: 10px; margin-bottom: 30px; flex-wrap: wrap; }
        .filter-bar button { padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: pointer; }
        .filter-bar button.active { background: #007bff; color: white; border-color: #007bff; }
        .users-table { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #f8f9fa; padding: 15px; text-align: left; font-weight: 600; border-bottom: 2px solid #dee2e6; }
        td { padding: 15px; border-bottom: 1px solid #dee2e6; }
        .role-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; color: white; }
        .role-badge.student { background: #007bff; }
        .role-badge.supervisor { background: #28a745; }
        .role-badge.mentor { background: #17a2b8; }
        .role-badge.admin { background: #dc3545; }
        .action-buttons { display: flex; gap: 8px; }
        .btn-edit, .btn-delete { padding: 6px 12px; border: none; border-radius: 4px; cursor: pointer; font-size: 12px; white-space: nowrap; }
        .btn-edit { background: #ffc107; color: #000; }
        .btn-edit:hover { background: #e0a800; }
        .btn-delete { background: #dc3545; color: white; }
        .btn-delete:hover { background: #c82333; }
        .btn-primary { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .btn-primary:hover { background: #0056b3; }
        .alert { padding: 12px; border-radius: 4px; margin-bottom: 20px; }
        .alert-error { background: #f8d7da; color: #721c24; }
        .loading { text-align: center; padding: 40px; }
      `}</style>
    </Layout>
  );
}
