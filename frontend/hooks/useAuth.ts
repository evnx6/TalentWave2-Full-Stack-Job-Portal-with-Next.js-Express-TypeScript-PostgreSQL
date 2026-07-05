'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { User } from '@/types';

interface AuthState {
  user:    User | null;
  token:   string | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, token: null, loading: true });
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('tw_token');
    const raw   = localStorage.getItem('tw_user');
    if (token && raw) {
      try {
        setState({ user: JSON.parse(raw) as User, token, loading: false });
      } catch {
        setState({ user: null, token: null, loading: false });
      }
    } else {
      setState({ user: null, token: null, loading: false });
    }
  }, []);

  const login = useCallback((token: string, user: User) => {
    localStorage.setItem('tw_token', token);
    localStorage.setItem('tw_user',  JSON.stringify(user));
    setState({ user, token, loading: false });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('tw_token');
    localStorage.removeItem('tw_user');
    setState({ user: null, token: null, loading: false });
    router.push('/login');
  }, [router]);

  return { ...state, login, logout };
}