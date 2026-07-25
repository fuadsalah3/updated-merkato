import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { useToast } from '../ui/Toast';
import client from '../../services/api';

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useApp();
  const toast = useToast();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const error = searchParams.get('error');

      if (error) {
        toast.error('Google authentication failed');
        navigate('/login');
        return;
      }

      if (!token) {
        toast.error('No authentication token received');
        navigate('/login');
        return;
      }

      try {
        // Store token and get user info
        localStorage.setItem('merkato_token', token);
        
        // Fetch user data
        const res = await client.get('/auth/me');
        const userData = res.data.data.user;

        login({ user: userData, token });
        toast.success(`Welcome back, ${userData.name}!`);

        // Redirect based on role
        if (userData.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/');
        }
      } catch (err) {
        console.error('Auth callback error:', err);
        toast.error('Failed to complete authentication');
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate, login, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader className="h-12 w-12 animate-spin text-brand-500 mx-auto mb-4" />
        <p className="text-lg font-semibold">Completing sign in...</p>
        <p className="text-sm text-ink-500 mt-2">Please wait while we verify your account</p>
      </div>
    </div>
  );
};

export default GoogleCallback;
