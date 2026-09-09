// src/hooks/useSession.ts
import { useState, useEffect } from 'react';
import supabase from '../services/supabaseClient';
import { Session, User, AuthChangeEvent } from '@supabase/supabase-js';
import { FriendOrRequest } from '../context/SessionContext';

// Definir la interfaz de UserProfile con propiedades opcionales y flexibles
interface UserProfile {
  id: string;
  email: string;
  username: string | null;
  [key: string]: any; // Permitir propiedades adicionales de la tabla 'profiles'
}

// Definir el tipo devuelto por el hook
interface SessionContextType {
  session: Session | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  updateProfile: (profile: UserProfile) => void;
  amigos: FriendOrRequest[];
  pendingRequests: FriendOrRequest[];
  handleAcceptRequest: (userId: string) => void;
  handleRejectRequest: (userId: string) => void;
  onLogout: () => Promise<void>;
}

export const useSession = (): SessionContextType => {
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Propiedades y funciones temporales (a implementar con lógica de Supabase)
  const amigos: FriendOrRequest[] = [];
  const pendingRequests: FriendOrRequest[] = [];

  const handleAcceptRequest = (userId: string): void => {
    console.log(`Accepting request for user: ${userId}`);
    // TODO: Implementar lógica de Supabase para aceptar solicitud (ej. actualizar 'friends' y eliminar de 'requests')
  };

  const handleRejectRequest = (userId: string): void => {
    console.log(`Rejecting request for user: ${userId}`);
    // TODO: Implementar lógica de Supabase para rechazar solicitud (ej. eliminar de 'requests')
  };

  const onLogout = async (): Promise<void> => {
    setIsLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Logout Error:', error);
    }
    setSession(null);
    setUserProfile(null);
    setIsLoading(false);
  };

  // 1. Obtiene la sesión y se suscribe a los cambios (Login/Logout)
  useEffect(() => {
    // Escucha el evento de autenticación de Supabase
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, newSession: Session | null) => {
        setSession(newSession);
        if (newSession?.user) {
          fetchProfile(newSession.user);
        } else {
          setUserProfile(null);
          setIsLoading(false);
        }
      }
    );

    // Intenta obtener la sesión inicial
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      const { session: initialSession } = data;
      setSession(initialSession);
      if (initialSession?.user) {
        fetchProfile(initialSession.user);
      } else {
        setIsLoading(false);
      }
    });

    // Limpieza al desmontar
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // 2. Carga el perfil del usuario autenticado
  const fetchProfile = async (user: User): Promise<void> => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select(`id, email, username`)
      .eq('id', user.id)
      .single();

    if (error) {
      if (error.code !== 'PGRST116') {
        console.error('Error al cargar perfil:', error);
      }
      setUserProfile({ id: user.id, email: user.email || '', username: null });
    } else if (data) {
      setUserProfile(data as UserProfile);
    } else {
      // Si no hay datos (registro nuevo), forzamos el setup
      setUserProfile({ id: user.id, email: user.email || '', username: null });
    }

    setIsLoading(false);
  };

  // 3. Función para actualizar el perfil desde otras pantallas (ej. UsernameSetupScreen)
  const updateProfile = (profile: UserProfile): void => {
    setUserProfile(profile);
  };

  // 4. Devolver el objeto requerido por SessionContextType
  return {
    session,
    userProfile,
    isLoading,
    updateProfile,
    amigos,
    pendingRequests,
    handleAcceptRequest,
    handleRejectRequest,
    onLogout,
  };
};