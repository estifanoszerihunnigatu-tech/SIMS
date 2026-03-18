import { useState } from 'react';
import { studentAPI } from '../services/api';

export default function TestAPI() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const testAPI = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('Testing API...');
      
      // Check token
      const token = localStorage.getItem('sims_token');
      const user = localStorage.getItem('sims_user');
      
      console.log('Token exists:', !!token);
      console.log('User:', user);
      
      if (!token) {
        throw new Error('No token found. Please login first.');
      }

      // Call API
      const apps = await studentAPI.getMyApplications();
      console.log('API Response:', apps);
      
      setResult({
        success: true,
        token: token ? 'EXISTS' : 'MISSING',
        user: user ? JSON.parse(user) : null,
        response: apps,
        responseType: typeof apps,
        isArray: Array.isArray(apps),
        count: Array.isArray(apps) ? apps.length : (apps.data ? apps.data.length : 0),
        applications: Array.isArray(apps) ? apps : (apps.data || [])
      });
    } catch (err) {
      console.error('API Test Error:', err);
      setError(err.message || 'Unknown error');
      setResult({
        success: false,
        error: err.message,
        errorDetails: err.response?.data || null
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>API Test Page</h1>
      <p>This page tests the student applications API endpoint.</p>
      
      <button 
        onClick={testAPI}
        disabled={loading}
        style={{
          padding: '12px 24px',
          background: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '16px',
          marginBottom: '20px'
        }}
      >
        {loading ? 'Testing...' : 'Test API'}
      </button>

      {error && (
        <div style={{
          padding: '15px',
          background: '#f8d7da',
          color: '#721c24',
          borderRadius: '4px',
          marginBottom: '20px'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div style={{
          background: 'white',
          padding: '20px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h2>Test Results</h2>
          
          <div style={{ marginBottom: '20px' }}>
            <h3>Authentication</h3>
            <p><strong>Token:</strong> {result.token}</p>
            {result.user && (
              <>
                <p><strong>User Name:</strong> {result.user.name}</p>
                <p><strong>User Email:</strong> {result.user.email}</p>
                <p><strong>User Role:</strong> {result.user.role}</p>
              </>
            )}
          </div>

          {result.success && (
            <>
              <div style={{ marginBottom: '20px' }}>
                <h3>Response Info</h3>
                <p><strong>Response Type:</strong> {result.responseType}</p>
                <p><strong>Is Array:</strong> {result.isArray ? 'Yes' : 'No'}</p>
                <p><strong>Applications Count:</strong> {result.count}</p>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <h3>Applications</h3>
                {result.applications.length === 0 ? (
                  <p>No applications found</p>
                ) : (
                  result.applications.map((app, index) => (
                    <div key={index} style={{
                      padding: '15px',
                      background: '#f8f9fa',
                      borderRadius: '4px',
                      marginBottom: '10px'
                    }}>
                      <p><strong>Application ID:</strong> {app.id}</p>
                      <p><strong>Status:</strong> {app.status}</p>
                      <p><strong>Has Internship:</strong> {app.internship ? 'Yes' : 'No'}</p>
                      {app.internship && (
                        <>
                          <p><strong>Internship Title:</strong> {app.internship.title}</p>
                          <p><strong>Company:</strong> {app.internship.company_name}</p>
                        </>
                      )}
                      <p><strong>Is Accepted:</strong> {app.status === 'accepted' ? 'Yes' : 'No'}</p>
                      <p><strong>Should Show in Dropdown:</strong> {(app.status === 'accepted' && app.internship) ? 'YES ✅' : 'NO ❌'}</p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          <div>
            <h3>Raw Response</h3>
            <pre style={{
              background: '#f8f9fa',
              padding: '15px',
              borderRadius: '4px',
              overflow: 'auto',
              fontSize: '12px'
            }}>
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        </div>
      )}

      <div style={{ marginTop: '40px', padding: '20px', background: '#e7f3ff', borderRadius: '4px' }}>
        <h3>Instructions</h3>
        <ol>
          <li>Make sure you are logged in as a student</li>
          <li>Click the "Test API" button above</li>
          <li>Check the results to see if applications are being loaded</li>
          <li>Open browser console (F12) to see detailed logs</li>
        </ol>
        <p><strong>Expected Result:</strong> You should see 1 application with status "accepted" and internship details.</p>
      </div>
    </div>
  );
}
