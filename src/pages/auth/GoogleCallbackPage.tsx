import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore, type AuthUser } from '../../store/authStore';

const GoogleCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);
  const [message, setMessage] = useState('Finishing secure Google sign-in…');

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) { setMessage('Google sign-in did not return a session. Please try again.'); return; }
    localStorage.setItem('placement_os_token', token);
    api.get<AuthUser>('/api/auth/me').then(({ data }) => { setUser(data); navigate('/onboarding', { replace: true }); }).catch(() => { localStorage.removeItem('placement_os_token'); setMessage('Unable to verify your PlacementOS session. Please try again.'); });
  }, [navigate, setUser]);

  return <div className="min-h-screen bg-[#08080C] text-white flex items-center justify-center p-6"><div className="w-full max-w-sm text-center p-7 rounded-2xl bg-[#111118] border border-[#29293A]"><LoaderCircle className="w-7 h-7 text-primary-400 animate-spin mx-auto" /><h1 className="mt-4 text-lg font-bold">Google sign-in</h1><p className="mt-2 text-sm text-[#A0A0B4]">{message}</p><CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mt-4" /></div></div>;
};

export default GoogleCallbackPage;
