import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface User {
  id: number;
  username: string;
  nome_commerciale: string;
}

interface AuthResponse {
  success: boolean;
  user: User;
}

export function useAuth() {
  const queryClient = useQueryClient();

  // Query per verificare se l'utente è autenticato
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['/api/auth/me'],
    enabled: false, // Disabilitata per evitare loop infinito
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: 60000,
  });

  // Mutation per login
  const loginMutation = useMutation({
    mutationFn: async (credentials: { username: string; password: string }) => {
      const response = await apiRequest('POST', '/api/auth/login', credentials);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/auth/me'], { user: data.user });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });

  // Mutation per registrazione
  const registerMutation = useMutation({
    mutationFn: async (userData: { username: string; password: string; nome_commerciale: string }) => {
      const response = await apiRequest('POST', '/api/auth/register', userData);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['/api/auth/me'], { user: data.user });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
  });

  // Mutation per logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/auth/logout');
      return response.json();
    },
    onSuccess: () => {
      queryClient.setQueryData(['/api/auth/me'], null);
      queryClient.clear(); // Pulisce tutta la cache
      window.location.href = '/login'; // Redirect al login
    },
  });

  const isAuthenticated = !!(user as any)?.user && !error;
  const currentUser = (user as any)?.user || null;

  return {
    user: currentUser,
    isAuthenticated,
    isLoading,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutate,
    loginLoading: loginMutation.isPending,
    registerLoading: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}