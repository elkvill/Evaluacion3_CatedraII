"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { UserProfile } from '@/types';
import { MOCK_PERSONNEL } from '@/lib/mock-data';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const FAKE_USER_TOKEN = 'fake_user_token';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Simulate checking for a user session
    try {
      const storedUser = localStorage.getItem(FAKE_USER_TOKEN);
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem(FAKE_USER_TOKEN);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    // In a real app, you'd call Firebase auth here.
    // For this demo, we'll simulate a successful login for any non-empty credentials.
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (email && pass) {
      const loggedInUser: UserProfile = {
        uid: '12345',
        email: email,
        displayName: 'Ricardo Mendoza',
        photoURL: MOCK_PERSONNEL[0].avatarUrl,
        role: 'Gerente',
      };
      localStorage.setItem(FAKE_USER_TOKEN, JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      router.push('/dashboard');
    } else {
      // Handle login failure
      throw new Error("Invalid credentials");
    }
    setLoading(false);
  };

  const logout = () => {
    setLoading(true);
    // In a real app, you'd call Firebase signOut here.
    localStorage.removeItem(FAKE_USER_TOKEN);
    setUser(null);
    router.push('/login');
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
