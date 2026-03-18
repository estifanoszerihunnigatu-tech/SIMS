import { useEffect } from 'react';
import { useRouter } from 'next/router';

export function useAuth(requiredRole = null) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('sims_token');
    const userStr = localStorage.getItem('sims_user');

    // Check if user is logged in
    if (!token || !userStr) {
      router.push('/');
      return;
    }

    // Check role if required
    if (requiredRole) {
      try {
        const user = JSON.parse(userStr);
        
        // If user role doesn't match required role, redirect to their own dashboard
        if (user.role !== requiredRole) {
          alert(`Access Denied! You are logged in as ${user.role}. Please logout to access other portals.`);
          router.push(`/${user.role}/dashboard`);
          return;
        }
      } catch (err) {
        console.error('Auth error:', err);
        router.push('/');
      }
    }
  }, [requiredRole, router]);
}

export function checkAuth() {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('sims_token');
  const userStr = localStorage.getItem('sims_user');
  
  if (!token || !userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}
